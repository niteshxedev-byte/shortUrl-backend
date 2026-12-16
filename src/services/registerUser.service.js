import User from "../models/user.model.js";
import { hashPassword } from "../utils/bcrypt.util.js";

/**
 * Registers a new user after checking for duplicate email addresses and hashing the password.
 */
export async function registerUserService({ userName, userEmail, userPassword }) {
    const existingUser = await User.findOne({ userEmail });
    if (existingUser) {
        const error = new Error("User already exists");
        error.statusCode = 409;
        error.extra = "Try logging in or resetting the password";
        throw error;
    }

    const hashedPassword = await hashPassword(userPassword, 10);

    const newUser = await User.create({
        userName,
        userEmail,
        userPassword: hashedPassword,
    });

    return newUser;
}
