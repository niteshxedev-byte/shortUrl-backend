import { updateShortUrlService } from "../services/updateShortUrl.service.js";

/**
 * Handles PATCH /api/update/link/:id.
 * Updates `originalUrl`, `customAlias`, or `expireTime` for a link owned by the authenticated user.
 */
export const updateShortUrlController = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userid;
        const { originalUrl, customAlias, expireTime } = req.body;

        if (!userId) {
            return res.status(401).json({ error: "Unauthorized: User session not found" });
        }

        const updatedLink = await updateShortUrlService(id, userId, {
            originalUrl,
            customAlias,
            expireTime,
        });

        return res.status(200).json({
            message: "Link updated successfully",
            link: updatedLink,
        });
    } catch (error) {
        console.error("Error in updateShortUrlController:", error.message);
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            error: error.message || "Failed to update link",
        });
    }
};

