import { Router } from "express";
import { handleValidation } from "../middleware/validate.js";
import { upload } from "../utils/multer.js";
import {
  register,
  registerValidators,
  verifyEmail,
  login,
  loginValidators,
  refresh,
  logout,
  requestReset,
  requestResetValidators,
  resetPassword,
  resetValidators,
  googleAuth,
  googleCallback,
} from "../controllers/auth.controller.js";

const router = Router();

router.post(
  "/register",
  upload.single("avatar"),
  registerValidators,
  handleValidation,
  register
);
router.post("/verify-email", verifyEmail);

router.post("/login", loginValidators, handleValidation, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.post(
  "/request-reset",
  requestResetValidators,
  handleValidation,
  requestReset
);
router.post(
  "/reset-password",
  resetValidators,
  handleValidation,
  resetPassword
);

// Google OAuth
router.get("/google", googleAuth);
router.get("/google/callback", ...googleCallback);
router.get("/google/failure", (_req, res) =>
  res.status(401).json({ message: "Google auth failed" })
);

export default router;
