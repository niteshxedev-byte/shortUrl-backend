import mongoose from "mongoose";

/**
 * Schema for guest (unauthenticated) short URLs.
 * Guest links do not generate QR codes and are separate from registered users' links.
 */
const unAuthShortUrlSchema = new mongoose.Schema(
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
    },
    { timestamps: true }
);

const UnAuthShortUrl = mongoose.model("unAuthShortUrl", unAuthShortUrlSchema);

export default UnAuthShortUrl;
