import ShortUrl from "../models/shortUrl.model.js";
import UnAuthShortUrl from "../models/unAuthShortUrl.model.js";
import { buildShortUrl } from "../utils/nanoid.util.js";
import { safeRedisGet,safeRedisSet } from "../config/redis.config.js";





const isLinkExpired = (link) => {
    if (!link?.expireTime || link.expireTime === -1) return false;
    return Date.now() > new Date(link.createdAt).getTime() + link.expireTime;
};

const getRemainingTllSeconds = (link) => {
    if(link.expireTime === -1){
        return 86400; // cache never expire for 24h 
    }
    const remainingMs = new Date(link.createdAt).getTime() + link.expireTime - Date.now();
        return Math.floor(remainingMs/1000);
};



/**
 * Resolves a short code to its original URL and atomically increments its click counter.
 * Checks authenticated links first, then falls back to guest links. Returns null if not found.
 */
export const useShortUrlService = async (shortCode) => {

    const cacheKey = `short:${shortCode}`;

    // -/ 1. Check Redis cache first

    const cached = await safeRedisGet(cacheKey);
    if(cached){
        const {originalUrl , isAuth,id}= JSON.parse(cached);
        if(isAuth && id){
          
             ShortUrl.updateOne({ _id: id }, { $inc: { clicks: 1 } }).catch((err) =>
    console.error("Click increment failed:", err.message)
);
        }
          return originalUrl;
    }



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

        await safeRedisSet(
            cacheKey,
            JSON.stringify({
                originalUrl : authLink.originalUrl,
                isAuth :true,
                id :authLink._id
            }),
        getRemainingTllSeconds(authLink)
        )
        return authLink.originalUrl;
    }

    const guestLink = await UnAuthShortUrl.findOne({ shortUrl: fullShortUrl });
    if (guestLink?.originalUrl) {
        if (isLinkExpired(guestLink)) {
            return null;
        }

        await safeRedisSet(
            cacheKey,
        JSON.stringify({
            originalUrl :guestLink.originalUrl,
            isAuth : false,
           
        }),
         getRemainingTllSeconds(guestLink)

        )
        
        return guestLink.originalUrl;
    }

    return null;
};
