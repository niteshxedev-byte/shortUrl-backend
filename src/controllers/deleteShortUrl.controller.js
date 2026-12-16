import { deleteShortUrlService } from "../services/deleteShortUrl.service.js";

/**
 * Handles DELETE /api/delete/link and DELETE /api/delete/link/:id.
 * Accepts link identifier from request body, URL params, or query params.
 */
export const deleteShortUrlController = async (req, res) => {
    try {
        const linkId =
            req.body?.link_id ||
            req.body?.id ||
            req.params?.id ||
            req.query?.link_id ||
            req.query?.id;
        const userId = req.user?.userid;

        if (!linkId) {
            return res.status(400).json({ error: "Missing link_id in request" });
        }

        if (!userId) {
            return res.status(401).json({ error: "Unauthorized: User session not found" });
        }

        const result = await deleteShortUrlService(linkId, userId);

        return res.status(200).json({
            message: "Link deleted and user updated successfully",
            deletedLink: result.deletedLink,
            updatedUser: result.updatedUser,
        });
    } catch (error) {
        console.error("Error in deleteShortUrlController:", error.message);
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            error: error.message || "Failed to delete link",
        });
    }
};
