import { body } from "express-validator";
import { nanoid } from "nanoid";
import { config } from "../config/env.js";
import User from "../models/User.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import { sendVerificationEmail, sendResetEmail } from "../utils/mailer.js";
import { redis } from "../config/redis.js";
import passport from "../services/passport.js";

function setRefreshCookie(res, token) {
  res.cookie("rt", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false, // set true behind HTTPS/proxy
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });
}

export const registerValidators = [
  body("name").notEmpty(),
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
];

export async function register(req, res) {
  const { name, email, password } = req.body;
  const avatarUrl = req.file
    ? `${config.baseUrl}/uploads/${req.file.filename}`
    : null;

  const exists = await User.findOne({ where: { email: email.toLowerCase() } });
  if (exists)
    return res.status(409).json({ message: "Email already registered" });

  const token = nanoid(32);
  const expiry = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    avatarUrl,
    emailVerificationToken: token,
    emailVerificationExpires: expiry,
    role: "user",
  });

  const link = `${
    config.clientUrl
  }/verify-email?token=${token}&email=${encodeURIComponent(email)}`;
  await sendVerificationEmail(email, link);
  res.json({ message: "Registered. Check email for verification link." });
}

export async function verifyEmail(req, res) {
  const { token, email } = req.body;
  const user = await User.findOne({
    where: { email: email?.toLowerCase(), emailVerificationToken: token },
  });
  if (
    !user ||
    !user.emailVerificationExpires ||
    user.emailVerificationExpires < new Date()
  ) {
    return res.status(400).json({ message: "Invalid or expired token" });
  }
  user.emailVerificationToken = null;
  user.emailVerificationExpires = null;
  user.emailVerifiedAt = new Date();
  await user.save();
  res.json({ message: "Email verified" });
}

export const loginValidators = [
  body("email").isEmail(),
  body("password").notEmpty(),
];

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email: email.toLowerCase() } });
  if (!user || !user.password)
    return res.status(401).json({ message: "Invalid credentials" });

  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  if (!user.emailVerifiedAt)
    return res.status(403).json({ message: "Please verify your email first" });

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role });

  // store refresh in Redis (keyed by token -> userId)
  await redis.set(`rt:${refreshToken}`, String(user.id), {
    EX: 60 * 60 * 24 * 30,
  });

  setRefreshCookie(res, refreshToken);

  res.json({ accessToken, user: user.toSafeJSON() });
}

export async function refresh(req, res) {
  const token = req.cookies?.rt;
  if (!token) return res.status(401).json({ message: "No refresh token" });

  try {
    verifyRefreshToken(token);
    const userId = await redis.get(`rt:${token}`);
    if (!userId)
      return res.status(401).json({ message: "Invalid refresh token" });

    const user = await User.findByPk(userId);
    if (!user) return res.status(401).json({ message: "Invalid user" });

    const accessToken = signAccessToken({ id: user.id, role: user.role });
    res.json({ accessToken });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
}

export async function logout(req, res) {
  const token = req.cookies?.rt;
  if (token) {
    await redis.del(`rt:${token}`);
  }
  res.clearCookie("rt");
  res.json({ message: "Logged out" });
}

// Password reset
export const requestResetValidators = [body("email").isEmail()];
export async function requestReset(req, res) {
  const { email } = req.body;
  const user = await User.findOne({ where: { email: email.toLowerCase() } });
  if (user) {
    const token = nanoid(32);
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes
    await user.save();
    const link = `${config.clientUrl}/reset-password?token=${token}`;
    await sendResetEmail(email, link);
  }
  res.json({ message: "If your email exists, a reset link has been sent." });
}

export const resetValidators = [
  body("token").notEmpty(),
  body("password").isLength({ min: 6 }),
];
export async function resetPassword(req, res) {
  const { token, password } = req.body;
  const user = await User.findOne({ where: { resetPasswordToken: token } });
  if (
    !user ||
    !user.resetPasswordExpires ||
    user.resetPasswordExpires < new Date()
  ) {
    return res.status(400).json({ message: "Invalid or expired token" });
  }
  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();
  res.json({ message: "Password updated" });
}

// Google OAuth handlers (redirect flow)
export const googleAuth = passport.authenticate("google", {
  scope: ["profile", "email"],
});

export const googleCallback = [
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/auth/google/failure",
  }),
  async (req, res) => {
    const user = req.user;
    const accessToken = signAccessToken({ id: user.id, role: user.role });
    const refreshToken = signRefreshToken({ id: user.id, role: user.role });
    await redis.set(`rt:${refreshToken}`, String(user.id), {
      EX: 60 * 60 * 24 * 30,
    });
    setRefreshCookie(res, refreshToken);

    // Redirect back to frontend with access token in URL hash (or store only cookie & let frontend /auth/refresh)
    const redirect = `${config.clientUrl}/?google=1`;
    res.redirect(redirect);
  },
];
