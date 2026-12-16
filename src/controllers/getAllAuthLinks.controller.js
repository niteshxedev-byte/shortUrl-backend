import { getAllAuthLinksService } from "../services/getAllAuthLinks.service.js";

/**
 * Handles GET /api/getallAuth/links.
 * Returns all short links belonging to the authenticated user.
 */
export const getAllAuthLinksController = async (req, res) => {
    try {
        const userId = req.user?.userid;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized: User ID not found in session" });
        }

        const links = await getAllAuthLinksService(userId);
        return res.status(200).json({
            message: "User links fetched successfully",
            count: links.length,
            links,
        });


        
    } catch (error) {
        console.error("Error in getAllAuthLinksController:", error.message);
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            error: error.message || "Internal server error while fetching links",
        });
    }
};
