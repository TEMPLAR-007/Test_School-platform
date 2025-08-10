import mongoose, { Schema, Document, Model } from "mongoose";

export interface CertificateDocument extends Document {
    userId: mongoose.Types.ObjectId;
    userEmail: string;
    highestLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    issuedAt: Date;
}

const certificateSchema = new Schema<CertificateDocument>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userEmail: { type: String, required: true, index: true },
    highestLevel: { type: String, enum: ["A1", "A2", "B1", "B2", "C1", "C2"], required: true },
    issuedAt: { type: Date, default: Date.now },
});

certificateSchema.index({ userId: 1, issuedAt: -1 });

export const Certificate: Model<CertificateDocument> = mongoose.model<CertificateDocument>("Certificate", certificateSchema);