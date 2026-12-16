import mongoose from "mongoose";

/**
 * Schema for authenticated user short URLs.
 * Stores the full short URL, generated QR data URL, expiration duration, and click count.
 */
const shortUrlSchema = new mongoose.Schema(
    {
        originalUrl: {
            type: String,
            required: true,
            trim: true,
        },
        shortUrl: {
            type: String,
            required: true,
            index: true,
            unique: true,
        },
        qrCode: {
            type: String,
        },
        expireTime: {
            type: Number,
            default: 300000, // 5 minutes in milliseconds
        },
        clicks: {
            type: Number,
            default: 0, // Incremented atomically via $inc on redirect
        },
    },
    { timestamps: true }
);

const ShortUrl = mongoose.model("ShortUrl", shortUrlSchema);

export default ShortUrl;
