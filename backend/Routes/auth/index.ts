import { RequestHandler, Router } from 'express';
import rateLimit from 'express-rate-limit';
import config from '../../config';
import {
    checkForgetPasswordOtp,
    checkRegistrationOtp,
    checkUserExist,
    deleteUserData,
    endSession,
    generateForgetPasswordOTP,
    logInUserData,
    registrationOtp,
    startBrowserSession,
    updateCurrentUser,
    updateUserData,
    updateUserPassword,
    userLogIn,
} from '../../Controller/user.controller';
import { middleware, requireBrowserOrigin } from '../../Middleware/auth.middleware';

export const authRoutes = Router();

function authRateLimit(max: number): RequestHandler[] {
    return config.IS_TEST ? [] : [rateLimit({
        windowMs: 15 * 60 * 1000,
        max,
        message: { message: 'Too many attempts. Try again in 15 minutes.' },
        standardHeaders: true,
        legacyHeaders: false,
    })];
}

const loginLimit = authRateLimit(30);
const otpSendLimit = authRateLimit(10);
const otpVerificationLimit = authRateLimit(30);

authRoutes.post('/login', ...loginLimit, userLogIn);
authRoutes.post('/session', ...loginLimit, requireBrowserOrigin, startBrowserSession);
authRoutes.post('/logout', middleware, endSession);
authRoutes.post('/password-resets', ...otpSendLimit, generateForgetPasswordOTP);
authRoutes.post('/password-resets/verify', ...otpVerificationLimit, checkForgetPasswordOtp);
authRoutes.post('/password-resets/complete', ...otpVerificationLimit, updateUserPassword);

authRoutes.get('/me', middleware, logInUserData);
authRoutes.patch('/me', middleware, updateCurrentUser);
authRoutes.post('/users/check-email', middleware, checkUserExist);
authRoutes.post('/users/invitations', middleware, ...otpSendLimit, registrationOtp);
authRoutes.post('/users', middleware, ...otpVerificationLimit, checkRegistrationOtp);
authRoutes.patch('/users/:userId', middleware, updateUserData);
authRoutes.delete('/users/:userId', middleware, deleteUserData);
