import { createClient } from "redis";
import { config } from "./env.js";

export const redis = createClient({ url: config.redisUrl });
redis.on("error", (err) => console.error("Redis Client Error", err));

export async function ensureRedis() {
  if (!redis.isOpen) {
    await redis.connect();
  }
}
