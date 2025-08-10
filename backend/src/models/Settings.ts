import mongoose, { Schema, Document, Model } from "mongoose";

export interface SettingsDocument extends Document {
    key: string;
    value: any;
    updatedAt: Date;
    updatedBy: mongoose.Types.ObjectId;
}

const settingsSchema = new Schema<SettingsDocument>(
    {
        key: { type: String, required: true, unique: true, index: true },
        value: { type: Schema.Types.Mixed, required: true },
        updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

export const Settings: Model<SettingsDocument> = mongoose.model<SettingsDocument>("Settings", settingsSchema);