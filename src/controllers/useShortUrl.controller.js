import { useShortUrlService } from "../services/useShortUrl.service.js";

/**
 * Handles GET /:shortCode.
 * Redirects to the original URL if found, or renders the 404 ERROR view otherwise.
 */
export const useShortUrlController = async (req, res, next) => {
    try {
        const { shortCode } = req.params;
        const originalUrl = await useShortUrlService(shortCode);

        if (!originalUrl) {
            return res.status(404).render("ERROR", {
                status: 404,
                message: "Short link not found",
            });
        }

        return res.redirect(originalUrl);
    } catch (error) {
        next(error);
    }
};
