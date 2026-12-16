import { nanoid } from "nanoid";

/**
 * Combines the application base URL and a short code into the full shortUrl stored in MongoDB.
 */
export function buildShortUrl(appUrl, shortCode) {
    return `${appUrl}${shortCode}`;
}


/**
 * Generates a random short code of `length` characters and prepends `appUrl`.
 */
export function generateShortUrl(appUrl, length = 10) {
    return buildShortUrl(appUrl, nanoid(length));
}
