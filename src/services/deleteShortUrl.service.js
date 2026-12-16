import mongoose from "mongoose";
import ShortUrl from "../models/shortUrl.model.js";
import User from "../models/user.model.js";
import { buildShortUrl } from "../utils/nanoid.util.js";
import { safeRedisDel } from "../config/redis.config.js";

/**
 * Deletes a short URL owned by `userId` (matched by ObjectId, full URL, or short code)
 * and removes its reference from the user's `linksCreated` array.
 */
export const deleteShortUrlService = async (linkIdentifier, userId) => {
    if (!linkIdentifier) {
        const error = new Error("Link identifier (ID or short URL) is required");
        error.statusCode = 400;
        throw error;
    }

    if (!userId) {
        const error = new Error("User ID is required");
        error.statusCode = 401;
        throw error;
    }

    const user = await User.findById(userId).select("linksCreated");
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    const identifier = String(linkIdentifier).trim();
    const isObjectId = mongoose.Types.ObjectId.isValid(identifier) && identifier.length === 24;

    const matchQuery = isObjectId
        ? { _id: identifier }
        : {
              shortUrl: {
                  $in: [identifier, buildShortUrl(process.env.APP_URL || "", identifier)],
              },
          };

    // Scope deletion to links present in this user's linksCreated list to enforce ownership
    const deletedLink = await ShortUrl.findOneAndDelete({
        ...matchQuery,
        _id: isObjectId
            ? { $eq: identifier, $in: user.linksCreated }
            : { $in: user.linksCreated },
    });

    if (!deletedLink) {
        const error = new Error("Short URL not found");
        error.statusCode = 404;
        throw error;
    }

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $pull: { linksCreated: deletedLink._id } },
        { returnDocument: "after" }
    ).select("-userPassword");

    const code = deletedLink.shortUrl.split("/").filter(Boolean).pop();
    await safeRedisDel(`short:${code}`);

    return {
        deletedLink,
        updatedUser,
    };
};
