import mongoose, { Schema, Types } from 'mongoose';
import { USER_ROLES, UserRole } from '../types/user.types';

interface UserRegister {
    vendorRef: Types.ObjectId,
    email: string,
    firstName: string
    lastName: string
    country: string
    city: string
    role: UserRole,
    password: string
    sessionVersion?: string;
}

const UserSchema = new mongoose.Schema<UserRegister>({
    vendorRef: { type: Schema.Types.ObjectId, required: true, ref: 'userData', index: true },
    email: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    country: { type: String, required: true },
    city: { type: String, required: true },
    role: { type: String, required: true, enum: USER_ROLES },
    password: { type: String, required: true, select: false },
    sessionVersion: { type: String, select: false }
},
    { timestamps: true }
);

export const User = mongoose.model<UserRegister>('userData', UserSchema);
