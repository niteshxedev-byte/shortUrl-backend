import bcrypt from "bcrypt";

/**
 * Hashes a plaintext password using bcrypt with the given salt rounds.
 */
export async function hashPassword(plainPassword, saltRounds = 10) {
    try {
        return await bcrypt.hash(plainPassword, saltRounds);
    } catch (error) {
        console.error("Password hashing failed:", error);
        throw error;
    }
}

/**
 * Compares a plaintext password against a stored bcrypt hash.
 */
export async function comparePassword(plainPassword, hashedPassword) {
    try {
        return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
        console.error("Password comparison failed:", error);
        throw error;
    }
}
