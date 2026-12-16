import User from "../models/user.model.js";
import "../models/shortUrl.model.js";

/**
 * Fetches all short URL documents created by the given user, sorted newest first.
 */
export const getAllAuthLinksService = async (userId) => {
    if (!userId) {
        const error = new Error("User ID is required");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findById(userId).populate({
        path: "linksCreated",
        options: { sort: { createdAt: -1 } },
    });

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    // Filter out any null entries left by externally deleted ShortUrl documents
    return (user.linksCreated || []).filter(Boolean);
};
