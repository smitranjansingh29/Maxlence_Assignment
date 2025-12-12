import { sequelize } from "../config/db.js";
import "./User.js";

export async function syncDb({ force = false } = {}) {
  await sequelize.authenticate();
  await sequelize.sync({ force });
  console.log("✅ Database synced");
}
