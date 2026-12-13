import joi from 'joi';

const email = joi.string().email({ tlds: false }).required();
const emailSchema = joi.object({ email });
const loginSchema = joi.object({ email, password: joi.string().required() });
const newPasswordSchema = loginSchema.keys({
    password: joi.string().min(6).max(72, 'utf8').required()
        .pattern(/[0-9]/).pattern(/[a-z]/).pattern(/[A-Z]/).pattern(/[^\w]/),
});
const otpSchema = joi.string().pattern(/^\d{6}$/).required();

export const validateEmail = (data: object) => emailSchema.validate(data);
export const validateLogin = (data: object) => loginSchema.validate(data);
export const validateUserCredentials = (data: object) => newPasswordSchema.validate(data);
export const validateOtp = (otp: unknown) => otpSchema.validate(otp);
