import express from "express";
import cors from "cors";
import "dotenv/config";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import {authLimiter, apiLimiter, redirectLimiter} from "./src/middleware/rateLimiting.js"

import connectDatabase from "./src/config/mongo.config.js";
import { verifyJwtToken } from "./src/utils/jwt.util.js";
import { connectRedis } from "./src/config/redis.config.js";

// Route modules
import createShortUrlRoutes from "./src/routes/shortUrl.routes.js";
import useShortUrlRoutes from "./src/routes/useShortUrl.routes.js";
import authRegisterRoutes from "./src/routes/authRegister.routes.js";
import authLoginRoutes from "./src/routes/authLogin.routes.js";
import getAllAuthLinksRoutes from "./src/routes/getAllAuthLinks.routes.js";
import updateShortUrlRoutes from "./src/routes/updateShortUrl.routes.js";
import deleteShortUrlRoutes from "./src/routes/deleteShortUrl.routes.js";

// Recreate __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);





const app = express();




// ================= Middleware =================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));
const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const originRegex = process.env.CLIENT_ORIGIN_REGEX
    ? new RegExp(process.env.CLIENT_ORIGIN_REGEX)
    : null;

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            const normalizedOrigin = origin.replace(/\/+$/, "");
            if (
                allowedOrigins.includes(normalizedOrigin) ||
                (originRegex && originRegex.test(normalizedOrigin))
            ) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);

// Configure EJS for server-rendered error pages
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));

// ================= Database =================
connectDatabase(process.env.MONGO_URI);
connectRedis().catch((error)=>console.log("redis  connection falid ",error.message));

// ================= Health & Auth Routes =================
app.get("/", apiLimiter, (req, res) => {
    res.status(200).json({
        message: "server is live",
        time: Date.now(),
    });
});

app.get("/api/auth/verify",authLimiter, (req, res) => {
    const token = req.cookies?.loginToken;
    if (!token) {
        return res.status(401).json({
            authenticated: false,
            message: "No session cookie found",
        });
    }

    try {
        const decoded = verifyJwtToken(token);
        return res.status(200).json({ authenticated: true, user: decoded });
    } catch (error) {
        return res.status(401).json({
            authenticated: false,
            message: "Invalid or expired session",
        });
    }
});

app.use("/api/create/user", authLimiter,authRegisterRoutes);
app.use("/api/login/user",authLimiter, authLoginRoutes);

app.post("/api/logout/user",apiLimiter,(req, res) => {
    res.clearCookie("loginToken", {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        secure: process.env.NODE_ENV === "production",
    });
    return res.status(200).json({ message: "Logged out successfully" });
});

// ================= Short URL API Routes =================
app.use("/api/getallAuth/links", redirectLimiter, getAllAuthLinksRoutes);
app.use("/api/create/shortUrl",apiLimiter, createShortUrlRoutes);
app.use("/api/update/link", apiLimiter,updateShortUrlRoutes);
app.use("/api/delete/link", apiLimiter,deleteShortUrlRoutes);

// ================= Public Redirect Route =================
// Keep after all /api/* routes so /:shortCode never shadows API GET endpoints
app.use("/",redirectLimiter, useShortUrlRoutes);

// ================= 404 & Error Handlers =================
app.use((req, res, next) => {
    const err = new Error("The page you are looking for does not exist.");
    err.status = 404;
    next(err);
});

app.use((err, req, res, next) => {
    const statusCode = err.status || 500;
    res.status(statusCode);
    res.render("ERROR", {
        status: statusCode,
        message: err.message || "Something went wrong on our end.",
    });
});


const server = app.listen(5000, "0.0.0.0", 65535, () => {
  console.log("Server running on port 5000");
});
server.keepAliveTimeout = 65000;
