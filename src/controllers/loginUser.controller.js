import User from "../models/user.model.js";
import { comparePassword } from "../utils/bcrypt.util.js";
import { generateJwtToken } from "../utils/jwt.util.js";

/**
 * Handles POST /api/login/user.
 * Verifies credentials, sets the HTTP-only `loginToken` cookie, and returns the JWT.
 */
export const loginUserController = async (req, res) => {
    try {
        const { userEmail, userPassword } = req.body;

        if (!userEmail || !userPassword) {
            return res.status(400).json({ error: "Missing input fields" });
        }

        const user = await User.findOne({ userEmail });
        if (!user) {
            return res.status(400).json({ error: "Email or password wrong" });
        }

        const isPasswordValid = await comparePassword(userPassword, user.userPassword);
        if (!isPasswordValid) {
            return res.status(400).json({ error: "Email or password wrong" });
        }

        const token = generateJwtToken(
            { userid: user._id },
            process.env.JSONWEBTOKENGENRATORKEY,
            "2h"
        );

        res.cookie("loginToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 2 * 60 * 60 * 1000, // 2 hours
        });

        return res.status(200).json({
            message: "Login successful",
            token,
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};
