import mongoose from 'mongoose';

const userOTP = new mongoose.Schema({
    email: { type: String, required: true, index: true },
    otp: { type: String, required: true },
    otpType: { type: String, required: true, enum: ['forgotOtp', 'userRegisterOtp'] },
    scope: { type: String, unique: true, sparse: true },
    attempts: { type: Number, default: 0 },
},
    { timestamps: true }
);

// Expire OTP documents automatically after 10 minutes (600 seconds)
userOTP.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

export const otpModel = mongoose.model('otp', userOTP);
