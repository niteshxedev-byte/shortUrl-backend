import { registerUserService } from "../services/registerUser.service.js";

/**
 * Handles POST /api/create/user.
 * Validates required registration fields and creates a new user account.
 */
export const registerUserController = async (req, res) => {
    try {
        const { userName, userEmail, userPassword } = req.body;

        if (!userName || !userEmail || !userPassword) {
            return res.status(400).json({
                error: "Missing input fields",
            });
        }

        const newUser = await registerUserService({ userName, userEmail, userPassword });

        return res.status(201).json({
            message: "new user created",
            userName: newUser.userName,
            userEmail: newUser.userEmail,
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            error: error.message || "Internal server error",
        });
    }
};
