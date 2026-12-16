import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { deleteShortUrlController } from "../controllers/deleteShortUrl.controller.js";

const router = Router();

// DELETE /api/delete/link and DELETE /api/delete/link/:id (requires valid user session)
router.delete("/", authMiddleware, deleteShortUrlController);
router.delete("/:id", authMiddleware, deleteShortUrlController);

export default router;
