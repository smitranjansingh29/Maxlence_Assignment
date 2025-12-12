import { config } from "../config/env.js";
import User from "../models/User.js";

export async function updateMe(req, res) {
  const me = await User.findByPk(req.user.id);
  if (!me) return res.status(404).json({ message: "Not found" });

  if (typeof req.body.name === "string" && req.body.name.trim()) {
    me.name = req.body.name.trim();
  }
  if (req.file) {
    me.avatarUrl = `${config.baseUrl}/uploads/${req.file.filename}`;
  }
  await me.save();
  res.json(me.toSafeJSON());
}

export async function getMe(req, res) {
  const me = await User.findByPk(req.user.id);
  if (!me) return res.status(404).json({ message: "Not found" });
  res.json(me.toSafeJSON());
}
