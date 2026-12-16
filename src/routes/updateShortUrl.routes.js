import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { updateShortUrlController } from "../controllers/updateShortUrl.controller.js";

const router = Router();

// PATCH /api/update/link/:id (requires valid user session)
router.patch("/:id", authMiddleware, updateShortUrlController);

export default router;

