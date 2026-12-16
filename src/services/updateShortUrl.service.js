import mongoose from "mongoose";
import ShortUrl from "../models/shortUrl.model.js";
import UnAuthShortUrl from "../models/unAuthShortUrl.model.js";
import User from "../models/user.model.js";
import { buildShortUrl } from "../utils/nanoid.util.js";
import { generateQrDataUrl } from "../utils/qrCode.util.js";
import {
    validateOriginalUrl,
    validateCustomAlias,
    parseExpireTime,
} from "../utils/linkValidation.util.js";

import { safeRedisDel } from "../config/redis.config.js";






/**
 * Updates an existing short link owned by `userId`.
 * Supports updating `originalUrl`, `customAlias` (regenerates QR code), and `expireTime`.
 */
export const updateShortUrlService = async (linkId, userId, { originalUrl, customAlias, expireTime }) => {
    if (!linkId || !mongoose.Types.ObjectId.isValid(linkId)) {
        const error = new Error("Valid link ID is required");
        error.statusCode = 400;
        throw error;
    }

    if (!userId) {
        const error = new Error("User ID is required");
        error.statusCode = 401;
        throw error;
    }

    const user = await User.findById(userId).select("linksCreated");
    if (!user || !user.linksCreated.some((id) => id.equals(linkId))) {
        const error = new Error("Short URL not found");
        error.statusCode = 404;
        throw error;
    }

    const existingLink = await ShortUrl.findById(linkId);
    if (!existingLink) {
        const error = new Error("Short URL not found");
        error.statusCode = 404;
        throw error;
    }

    const updates = {};

    if (originalUrl !== undefined) {
        updates.originalUrl = validateOriginalUrl(originalUrl);
    }

    if (expireTime !== undefined) {
        const parsedExpire = parseExpireTime(expireTime);
        if (parsedExpire === undefined) {
            const error = new Error("Invalid expireTime: must be a positive number (ms) or -1");
            error.statusCode = 400;
            throw error;
        }
        updates.expireTime = parsedExpire;
    }

    if (customAlias !== undefined) {
        const cleanAlias = typeof customAlias === "string" ? customAlias.trim() : "";
        if (cleanAlias) {
            const validAlias = validateCustomAlias(cleanAlias);
            const newShortUrl = buildShortUrl(process.env.APP_URL, validAlias);

            if (newShortUrl !== existingLink.shortUrl) {
                const [authExists, guestExists] = await Promise.all([
                    ShortUrl.exists({ shortUrl: newShortUrl, _id: { $ne: linkId } }),
                    UnAuthShortUrl.exists({ shortUrl: newShortUrl }),
                ]);

                if (authExists || guestExists) {
                    const error = new Error("Custom alias is already in use");
                    error.statusCode = 409;
                    throw error;
                }

                updates.shortUrl = newShortUrl;
                updates.qrCode = await generateQrDataUrl(newShortUrl);
            }
        }
    }

    if (Object.keys(updates).length === 0) {
        return existingLink;
    }





    const updateLink  = await ShortUrl.findByIdAndUpdate(
        linkId,
        { $set: updates },
        { returnDocument: "after" }
    );
    const oldCode = existingLink.shortUrl.split('/').filter(Boolean).pop();
    const newCode = updateLink.shortUrl.split('/').filter(Boolean).pop();

    await safeRedisDel(`short:${oldCode}`, `short:${newCode}`);

    return updateLink;

};

