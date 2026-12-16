import mongoose from "mongoose";

/**
 * Schema for registered users.
 * Links created while logged in are referenced in `linksCreated`.
 */
const userSchema = new mongoose.Schema(
    {
        userName: {
            type: String,
            required: true,
        },
        userEmail: {
            type: String,
            required: true,
            unique: true,
        },
        userPassword: {
            type: String,
            required: true,
        },
        linksCreated: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "ShortUrl",
            },
        ],
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
