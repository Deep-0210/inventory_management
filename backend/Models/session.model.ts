import mongoose, { Schema, Types } from 'mongoose';

interface SessionData {
    _id: string;
    userId: Types.ObjectId;
    expiresAt: Date;
}

const sessionSchema = new Schema<SessionData>({
    _id: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
});

export const Session = mongoose.model('Session', sessionSchema);
