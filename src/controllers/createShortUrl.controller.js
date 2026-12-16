import { createShortUrlService } from "../services/createShortUrl.service.js";

/**
 * Handles POST /api/create/shortUrl.
 * Uses `req.isGuest` (set by optionalAuthMiddleware) to choose between guest and authenticated flows.
 */
export const createShortUrlController = async (req, res) => {
    try {
        const { originalUrl,customAlias,expireTime } = req.body;
        const isAuthenticatedUser = !req.isGuest;
        
        const userId = req.user?.userid || null;

        const response = await createShortUrlService(originalUrl, isAuthenticatedUser, userId,customAlias,expireTime);
        return res.status(200).json(response);
    } catch (error) {
        console.error("Error in createShortUrlController:", error);
        return res.status(error.statusCode || 500).json({ error: error.message });
    }
};
