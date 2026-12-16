import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { getAllAuthLinksController } from "../controllers/getAllAuthLinks.controller.js";

const router = Router();

// GET /api/getallAuth/links (requires valid user session)
router.get("/", authMiddleware, getAllAuthLinksController);

export default router;
