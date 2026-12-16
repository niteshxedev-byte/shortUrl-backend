import QRCode from "qrcode";

/**
 * Generates a base64 PNG data URL QR code for the given URL string.
 */
export async function generateQrDataUrl(url) {
    return await QRCode.toDataURL(url);
}
