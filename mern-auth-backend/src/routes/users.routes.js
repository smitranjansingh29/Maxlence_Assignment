import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  deleteUser,
  getUser,
  listUsers,
} from "../controllers/users.controller.js";

const router = Router();

router.get("/", requireAuth, listUsers);
router.get("/:id", requireAuth, getUser);
router.delete("/:id", requireAuth, requireRole("admin"), deleteUser);

export default router;
