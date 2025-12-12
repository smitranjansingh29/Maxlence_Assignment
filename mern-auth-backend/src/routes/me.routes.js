import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../utils/multer.js";
import { getMe, updateMe } from "../controllers/me.controller.js";

const router = Router();

router.get("/", requireAuth, getMe);
router.put("/", requireAuth, upload.single("avatar"), updateMe);

export default router;
