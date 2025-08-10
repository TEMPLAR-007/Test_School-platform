import mongoose, { Schema, Document, Model } from "mongoose";

export interface OtpTokenDocument extends Document {
    userId: mongoose.Types.ObjectId;
    code: string;
    expiresAt: Date;
    purpose: "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_2FA";
    otpVersion: number;
    createdAt: Date;
}

const otpTokenSchema = new Schema<OtpTokenDocument>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
    purpose: { type: String, enum: ["EMAIL_VERIFY", "PASSWORD_RESET", "LOGIN_2FA"], required: true },
    otpVersion: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
});

otpTokenSchema.index({ userId: 1, purpose: 1 });

export const OtpToken: Model<OtpTokenDocument> = mongoose.model<OtpTokenDocument>("OtpToken", otpTokenSchema);