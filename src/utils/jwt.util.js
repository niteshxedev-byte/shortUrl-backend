import jwt from "jsonwebtoken";

/**
 * Signs a JSON Web Token with an object payload and expiration window.
 */
export const generateJwtToken = (payload, secretKey, expiresIn = "1h") => {
    try {
        // jwt.sign only accepts `expiresIn` when payload is a plain object
        if (typeof payload !== "object" || payload === null) {
            throw new Error("Payload must be a plain object when using expiresIn");
        }

        return jwt.sign(payload, secretKey, { expiresIn });
    } catch (error) {
        console.error("JWT generation error:", error.message);
        throw error;
    }
};

/**
 * Extracts a JWT string from the Authorization Bearer header or `loginToken` cookie.
 * Returns null if no usable token is present.
 */
export const extractAuthToken = (req) => {
    const authHeader = req.headers["authorization"];
    const headerToken =
        authHeader && authHeader.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : authHeader;

    const token = headerToken || req.cookies?.loginToken;

    if (!token || token === "null" || token === "undefined") {
        return null;
    }

    return token;
};

/**
 * Verifies a JWT using the configured server secret and returns the decoded payload.
 */
export const verifyJwtToken = (token) => {
    const secret = process.env.JSONWEBTOKENGENRATORKEY;
    if (!secret) {
        throw new Error("JWT secret key is not defined in environment variables");
    }

    return jwt.verify(token, secret);
};
