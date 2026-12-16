export const RESERVED_ALIASES = new Set(["api", "login", "register", "dashboard"]);
export const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,30}$/;

/**
 * Validates that a destination URL is a valid http/https URL and returns its trimmed value.
 */
export function validateOriginalUrl(originalUrl) {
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
 * Validates a custom alias format and ensures it is not a reserved route name.
 */
export function validateCustomAlias(alias) {
    const cleanAlias = typeof alias === "string" ? alias.trim() : "";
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

    return cleanAlias;
}

/**
 * Validates optional expiration duration (ms) or -1 for never-expiring links.
 * Returns undefined when omitted so the Mongoose schema default (300000 ms) applies.
 */
export function parseExpireTime(expireTime) {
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

