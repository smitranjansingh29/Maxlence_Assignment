import { Op } from "sequelize";
import User from "../models/User.js";
import { redis } from "../config/redis.js";

export async function listUsers(req, res) {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, Math.min(50, parseInt(req.query.limit) || 10));
  const q = (req.query.q || "").trim().toLowerCase();

  const cacheKey = `users:list:${page}:${limit}:${q}`;
  const cached = await redis.get(cacheKey);
  if (cached) {
    return res.json(JSON.parse(cached));
  }

  const where = q
    ? {
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { email: { [Op.like]: `%${q}%` } },
        ],
      }
    : {};

  const { rows, count } = await User.findAndCountAll({
    where,
    limit,
    offset: (page - 1) * limit,
    order: [["createdAt", "DESC"]],
  });

  const payload = {
    items: rows.map((u) => u.toSafeJSON()),
    total: count,
  };

  await redis.set(cacheKey, JSON.stringify(payload), { EX: 30 }); // short cache
  res.json(payload);
}

export async function getUser(req, res) {
  const { id } = req.params;
  const user = await User.findByPk(id);
  if (!user) return res.status(404).json({ message: "Not found" });
  res.json(user.toSafeJSON());
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  if (String(req.user.id) === String(id)) {
    return res.status(400).json({ message: "Cannot delete yourself" });
  }
  const user = await User.findByPk(id);
  if (!user) return res.status(404).json({ message: "Not found" });
  await user.destroy();

  // Invalidate caches
  const keys = await redis.keys("users:list:*");
  if (keys.length) await redis.del(keys);

  res.json({ message: "Deleted" });
}
