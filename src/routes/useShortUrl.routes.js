import { Router } from "express";
import { useShortUrlController } from "../controllers/useShortUrl.controller.js";

const router = Router();

// GET /:shortCode (public short URL redirect endpoint)
router.get("/:shortCode", useShortUrlController);

export default router;
