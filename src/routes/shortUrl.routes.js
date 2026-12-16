import { Router } from "express";
import { createShortUrlController } from "../controllers/createShortUrl.controller.js";
import optionalAuthMiddleware from "../middleware/optionalAuth.middleware.js";

const router = Router();

// POST /api/create/shortUrl (supports both guest and authenticated users)
router.post("/", optionalAuthMiddleware, createShortUrlController);

export default router;
