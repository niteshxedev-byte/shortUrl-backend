import ShortUrl from "../models/shortUrl.model.js";
import UnAuthShortUrl from "../models/unAuthShortUrl.model.js";
import { buildShortUrl } from "../utils/nanoid.util.js";





const isLinkExpired = (link) => {
    if (!link?.expireTime || link.expireTime === -1) return false;
    return Date.now() > new Date(link.createdAt).getTime() + link.expireTime;
};



/**
 * Resolves a short code to its original URL and atomically increments its click counter.
 * Checks authenticated links first, then falls back to guest links. Returns null if not found.
 */
export const useShortUrlService = async (shortCode) => {
    const fullShortUrl = buildShortUrl(process.env.APP_URL, shortCode);

    const authLink = await ShortUrl.findOne({ shortUrl: fullShortUrl });
    if (authLink?.originalUrl) {
        if (isLinkExpired(authLink)) {
            return null;
        }
        await ShortUrl.findOneAndUpdate(
            { _id: authLink._id },
            { $inc: { clicks: 1 } }
        );
        return authLink.originalUrl;
    }

    const guestLink = await UnAuthShortUrl.findOne({ shortUrl: fullShortUrl });
    if (guestLink?.originalUrl) {
        if (isLinkExpired(guestLink)) {
            return null;
        }
        return guestLink.originalUrl;
    }

    return null;
};
