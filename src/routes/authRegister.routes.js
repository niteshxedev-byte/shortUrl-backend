import { Router } from "express";
import { registerUserController } from "../controllers/registerUser.controller.js";

const router = Router();

// POST /api/create/user
router.post("/", registerUserController);

export default router;
