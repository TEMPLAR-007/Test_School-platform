import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole = "Admin" | "Student" | "Supervisor";

export interface UserDocument extends Document {
    email: string;
    passwordHash: string;
    role: UserRole;
    isEmailVerified: boolean;
    otpVersion: number; // increment to invalidate outstanding OTPs
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
    {
        email: { type: String, required: true, unique: true, lowercase: true, index: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ["Admin", "Student", "Supervisor"], default: "Student" },
        isEmailVerified: { type: Boolean, default: false },
        otpVersion: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export const User: Model<UserDocument> = mongoose.model<UserDocument>("User", userSchema);