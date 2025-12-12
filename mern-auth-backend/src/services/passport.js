import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { config } from "../config/env.js";
import User from "../models/User.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: config.google.clientID,
      clientSecret: config.google.clientSecret,
      callbackURL: config.google.callbackURL,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        const googleId = profile.id;

        let user = await User.findOne({ where: { googleId } });
        if (!user && email) {
          user = await User.findOne({ where: { email } });
        }
        if (!user) {
          user = await User.create({
            name: profile.displayName || "Google User",
            email: email || `user-${googleId}@google.local`,
            password: null,
            googleId,
            emailVerifiedAt: new Date(),
          });
        } else if (!user.googleId) {
          user.googleId = googleId;
          if (!user.emailVerifiedAt) user.emailVerifiedAt = new Date();
          await user.save();
        }

        return done(null, user);
      } catch (e) {
        done(e);
      }
    }
  )
);

export default passport;
