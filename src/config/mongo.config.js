import mongoose from "mongoose";

/**
 * Connects to MongoDB using the provided connection URI.
 * Exits the process on initial connection failure so the server does not run without a database.
 */
const connectDatabase = async (mongoUri) => {
    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

export default connectDatabase;
