import "dotenv/config";

export const config = {
  port: process.env.PORT || 4000,
  baseUrl: process.env.BASE_URL || "http://localhost:4000",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5174",

  db: {
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || "30d",
  },

  google: {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
  },

  emailFrom: process.env.EMAIL_FROM,

  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
};
