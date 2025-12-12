import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config/env.js";
import { syncDb } from "./models/index.js";
import { ensureRedis } from "./config/redis.js";
import { errorHandler } from "./middleware/error.js";
import passport from "./services/passport.js";
import { uploadsBase } from "./utils/multer.js";

const app = express();

// Middlewares
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// Static files (avatars)
app.use("/uploads", express.static("uploads"));

// Lazy-loaded routes
app.use("/api/auth", (await import("./routes/auth.routes.js")).default);
app.use("/api/users", (await import("./routes/users.routes.js")).default);
app.use("/api/me", (await import("./routes/me.routes.js")).default);

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Errors
app.use(errorHandler);

// Boot
const forceSync = process.argv.includes("--sync"); // optional: drop & recreate tables
const port = config.port;

ensureRedis()
  .then(() => syncDb({ force: forceSync }))
  .then(() => {
    app.listen(port, () => console.log(`🚀 API running at ${config.baseUrl}`));
  })
  .catch((e) => {
    console.error("Startup error", e);
    process.exit(1);
  });
