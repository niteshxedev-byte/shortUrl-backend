import ShortUrl from "../models/shortUrl.model.js";
import UnAuthShortUrl from "../models/unAuthShortUrl.model.js";
import User from "../models/user.model.js";
import { generateShortUrl ,buildShortUrl } from "../utils/nanoid.util.js";
import { generateQrDataUrl } from "../utils/qrCode.util.js";
const RESERVED_ALIASES = new Set(["api", "login", "register", "dashboard"]);
const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,30}$/;

/**
 * Validates that a destination URL is a valid http/https URL and returns its trimmed value.
 */
function validateOriginalUrl(originalUrl) {
    const trimmed = typeof originalUrl === "string" ? originalUrl.trim() : "";
    if (!trimmed) {
        const error = new Error("Destination URL is required");
        error.statusCode = 400;
        throw error;
    }

    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            throw new Error("Unsupported protocol");
        }
        return trimmed;
    } catch {
        const error = new Error("Please provide a valid http:// or https:// URL");
        error.statusCode = 400;
        throw error;
    }
}

/**
 * Validates optional expiration duration (ms) or -1 for never-expiring links.
 * Returns undefined when omitted so the Mongoose schema default (300000 ms) applies.
 */
function parseExpireTime(expireTime) {
    if (expireTime === undefined || expireTime === null || expireTime === "") {
        return undefined;
    }

    const parsed = Number(expireTime);
    if (parsed === -1 || (Number.isFinite(parsed) && parsed > 0)) {
        return parsed;
    }

    const error = new Error("Invalid expireTime: must be a positive number (ms) or -1");
    error.statusCode = 400;
    throw error;
}

/**
 * Creates a short URL either for an authenticated user (with QR code and user link history)
 * or for an anonymous guest (short URL only, no QR code).
 */
export const createShortUrlService = async (
    originalUrl,
    isAuthenticatedUser,
    userId,
    customAlias,
    expireTime
) => {
    const validatedUrl = validateOriginalUrl(originalUrl);
    const cleanAlias = typeof customAlias === "string" ? customAlias.trim() : "";

    let generatedShortUrl;

    if (cleanAlias && isAuthenticatedUser) {
        if (!ALIAS_PATTERN.test(cleanAlias)) {
            const error = new Error("Custom alias must be 3-30 characters (letters, numbers, - or _)");
            error.statusCode = 400;
            throw error;
        }

        if (RESERVED_ALIASES.has(cleanAlias.toLowerCase())) {
            const error = new Error("This custom alias is reserved");
            error.statusCode = 400;
            throw error;
        }

        generatedShortUrl = buildShortUrl(process.env.APP_URL, cleanAlias);

        const [authExists, guestExists] = await Promise.all([
            ShortUrl.exists({ shortUrl: generatedShortUrl }),
            UnAuthShortUrl.exists({ shortUrl: generatedShortUrl }),
        ]);

        if (authExists || guestExists) {
            const error = new Error("Custom alias is already in use");
            error.statusCode = 409;
            throw error;
        }
    } else {
        generatedShortUrl = generateShortUrl(process.env.APP_URL, 10);
    }

    if (isAuthenticatedUser) {
        const validatedExpireTime = parseExpireTime(expireTime);
        const qrDataUrl = await generateQrDataUrl(generatedShortUrl);

        const newShortUrl = new ShortUrl({
            originalUrl: validatedUrl,
            shortUrl: generatedShortUrl,
            qrCode: qrDataUrl,
            ...(validatedExpireTime !== undefined && { expireTime: validatedExpireTime }),
        });
        await newShortUrl.save();

        // Associate the newly created short URL with the authenticated user
        if (userId) {
            await User.findByIdAndUpdate(
                userId,
                { $push: { linksCreated: newShortUrl._id } },
                { returnDocument: "after" }
            );
        }

        return {
            message: "short url created",
            _id: newShortUrl._id,
            qrCode: qrDataUrl,
            shortUrl: generatedShortUrl,
            expireTime: newShortUrl.expireTime,
            originalUrl: validatedUrl,
        };
    }

    // Guest flow: store minimal record without QR code generation
    const newGuestShortUrl = new UnAuthShortUrl({
        originalUrl: validatedUrl,
        shortUrl: generatedShortUrl,
    });
    await newGuestShortUrl.save();

    return {
        message: "short unAuth url created",
        shortUrl: generatedShortUrl,
        originalUrl: validatedUrl,
    };
};
