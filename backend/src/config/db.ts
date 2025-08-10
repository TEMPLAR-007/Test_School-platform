import mongoose from "mongoose";
import { env } from "./env";

export async function connectToDatabase(): Promise<typeof mongoose> {
    mongoose.set("strictQuery", true);
    try {
        const conn = await mongoose.connect(env.MONGODB_URI);
        return conn;
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Failed to connect to MongoDB", error);
        throw error;
    }
}