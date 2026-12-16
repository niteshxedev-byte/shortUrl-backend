import { extractAuthToken, verifyJwtToken } from "../utils/jwt.util.js";

/**
 * Optional authentication middleware for endpoints supporting both guests and logged-in users.
 * Sets `req.isGuest = true` when no token is provided; verifies and attaches `req.user` otherwise.
 */
const optionalAuthMiddleware = (req, res, next) => {
    const token = extractAuthToken(req);

    if (!token) {
        req.isGuest = true;
        req.user = null;
        return next();
    }

    try {
        req.user = verifyJwtToken(token);
        req.isGuest = false;
        return next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

export default optionalAuthMiddleware;
