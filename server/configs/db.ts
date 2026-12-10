import mongoose from "mongoose";

// Defend against query selector injection: nested objects with $-prefixed keys
// in query filters are wrapped in $eq. Use mongoose.trusted() for intentional operators.
mongoose.set("sanitizeFilter", true);

// Register connection listeners once, at module load (not on every connect call).
mongoose.connection.on("connected", () => console.log("MongoDB connected"));
mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
mongoose.connection.on("error", (err) => console.error("MongoDB connection error:", err));

// Connect once at startup. Errors are not swallowed: the caller should fail fast.
const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI as string, {
        serverSelectionTimeoutMS: 10_000,
        socketTimeoutMS: 45_000,
        maxPoolSize: 10,
    });
};

export default connectDB;
