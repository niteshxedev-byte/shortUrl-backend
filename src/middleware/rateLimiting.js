import rateliming from "express-rate-limit";

class crateRateLimit {
  constructor(windowMs, limit, message = "Too many requests, please try again later.") {
    return rateliming({
      windowMs,
      limit,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        success: false,
        message,
      },
})}}
  


// Create and export your limiters directly
export const authLimiter = new crateRateLimit(
  15 * 60 * 1000, // 15 minutes
  10,             // max 10 requests
  "Too many login/signup attempts, please try again after 15 minutes."
);

export const apiLimiter = new crateRateLimit(
  60 * 1000,      // 1 minute
  60,             // max 60 requests
  "Too many API requests, please slow down."
);

export const redirectLimiter = new crateRateLimit(
  60 * 1000,      // 1 minute
  300,            // max 300 redirects
  "Too many redirect requests.");

export default crateRateLimit;
