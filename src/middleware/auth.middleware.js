import { extractAuthToken, verifyJwtToken } from "../utils/jwt.util.js";

/**
 * Strict authentication middleware.
 * Rejects requests with 401 when a valid JWT cookie or Bearer token is missing or invalid.
 */
const authMiddleware = (req, res, next) => {
    const token = extractAuthToken(req);

    if (!token) {
        return res.status(401).json({ message: "Authentication token required" });
    }

    try {
        req.user = verifyJwtToken(token);
        return next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

export default authMiddleware;
