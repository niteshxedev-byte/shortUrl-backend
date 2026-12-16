import { Router } from "express";
import { loginUserController } from "../controllers/loginUser.controller.js";

const router = Router();

// POST /api/login/user
router.post("/", loginUserController);

export default router;
