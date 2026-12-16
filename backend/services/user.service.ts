import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { isObjectIdOrHexString } from 'mongoose';
import { User } from '../Models/user.model';
import {
    validateEmail,
    validateLogin,
    validateOtp,
    validateUserCredentials,
} from '../Validation/ValidateCheckUserExist';
import { validateRegisterUser } from '../Validation/ValidateUserRegisterData';
import {
    canAssignRole,
    canManageVendors,
    OtpType,
    UserCredentialsType,
    UserDataType,
    UserRegisterOtpType,
    UserServiceType,
} from '../types/user.types';
import { createProfile } from '../View/CreateProfile';
import { ForgetOTPTemplate } from '../View/ForgetOTP';
import { sendOtp, verifyOtp } from './otp.service';
import { createSession } from './session.service';

const publicProfileFields = '_id vendorRef email firstName lastName country city role';
const dummyPassword = bcrypt.hash('inventory-login-placeholder', 10);

export async function checkUserExistService(actorEmail: string, email: string): Promise<UserServiceType<never>> {
    const actor = await User.findOne({ email: actorEmail });
    if (!actor || !canManageVendors(actor.role)) return { status: 403, message: 'You cannot check vendor accounts' };

    const { error } = validateEmail({ email });
    if (error) return { status: 400, message: error.message };

    const user = await User.findOne({ email });
    return { status: 200, message: user ? 'User Already Exist' : 'New User' };
}

export async function userLoginService(credentials: UserCredentialsType): Promise<UserServiceType<string>> {
    const { error } = validateLogin(credentials);
    if (error) return { status: 400, message: error.message };

    const user = await User.findOne({ email: credentials.email }).select('+password +sessionVersion').exec();
    const passwordMatches = await bcrypt.compare(credentials.password, user?.password ?? await dummyPassword);
    if (!user || !passwordMatches) {
        return { status: 401, message: 'Please check your email or password' };
    }

    const token = await createSession(user.id, user.email, user.sessionVersion ?? null);
    return { status: 200, message: 'LogIn successful', data: token };
}

export async function generateForgetPasswordOtpService(email: string): Promise<UserServiceType<never>> {
    const { error } = validateEmail({ email });
    if (error) return { status: 400, message: error.message };

    const user = await User.findOne({ email }).exec();
    if (user) {
        const sent = await sendOtp(
            { email, purpose: 'forgotOtp' },
            (code) => ForgetOTPTemplate(code, user.firstName, user.lastName)
        );
        if (!sent) console.error('Password recovery email could not be sent');
    }

    return { status: 200, message: 'OTP Generated Successfully' };
}

export async function checkForgetPasswordOtpService({ email, otp }: OtpType): Promise<UserServiceType<never>> {
    const { error } = validateEmail({ email });
    if (error) return { status: 400, message: error.message };
    if (validateOtp(otp).error) return { status: 400, message: 'Enter a six-digit OTP' };

    const valid = await verifyOtp({ email, purpose: 'forgotOtp' }, otp);
    return valid
        ? { status: 200, message: 'Correct OTP' }
        : { status: 400, message: 'Wrong OTP or expired code' };
}

export async function updateUserPasswordService({
    email,
    password,
    otp,
}: UserCredentialsType & { otp?: string }): Promise<UserServiceType<never>> {
    const { error } = validateUserCredentials({ email, password });
    if (error) return { status: 400, message: error.message };
    if (typeof otp !== 'string' || validateOtp(otp).error) {
        return { status: 400, message: 'Enter a six-digit OTP' };
    }

    const user = await User.findOne({ email }).exec();
    if (!user) return { status: 400, message: 'Wrong OTP or expired code' };

    const passwordHash = await bcrypt.hash(password, 10);
    if (!(await verifyOtp({ email, purpose: 'forgotOtp' }, otp, true))) {
        return { status: 400, message: 'Wrong OTP or expired code' };
    }

    const result = await User.updateOne({ _id: user._id }, { password: passwordHash, sessionVersion: randomUUID() });
    if (result.matchedCount === 0) return { status: 404, message: 'User not found' };
    return { status: 200, message: 'Password Updated Successfully' };
}

export async function getLoginUserDataService(email: string): Promise<UserServiceType<unknown>> {
    const user = await User.findOne({ email }).select(publicProfileFields);
    if (!user) return { status: 404, message: 'User Not Found' };
    return { status: 200, message: 'User Data', data: user };
}

export async function registrationOtpService(
    actorEmail: string,
    profile: UserDataType
): Promise<UserServiceType<never>> {
    const { error } = validateRegisterUser(profile);
    if (error) return { status: 400, message: error.message };

    const actor = await User.findOne({ email: actorEmail });
    if (!actor || !canAssignRole(actor.role, profile.role)) {
        return { status: 403, message: 'You cannot create a user with this role' };
    }
    if (await User.exists({ email: profile.email })) {
        return { status: 409, message: 'User already exists' };
    }

    const sent = await sendOtp(
        { email: profile.email, purpose: 'userRegisterOtp', issuer: actor.id, role: profile.role },
        (code) => createProfile(code, profile.firstName, profile.lastName)
    );
    return sent
        ? { status: 200, message: 'OTP Generated' }
        : { status: 503, message: 'Could not send the registration email' };
}

export async function checkRegistrationOtpService({
    email: actorEmail,
    userEmail: email,
    otp,
    password,
    ...details
}: UserRegisterOtpType): Promise<UserServiceType<never>> {
    const profile = { email, ...details };
    const { error } = validateRegisterUser(profile);
    if (error) return { status: 400, message: error.message };

    const credentials = validateUserCredentials({ email, password });
    if (credentials.error) return { status: 400, message: credentials.error.message };
    if (validateOtp(otp).error) return { status: 400, message: 'Enter a six-digit OTP' };

    const actor = await User.findOne({ email: actorEmail });
    if (!actor || !canAssignRole(actor.role, profile.role)) {
        return { status: 403, message: 'You cannot create a user with this role' };
    }
    if (await User.exists({ email })) return { status: 409, message: 'User already exists' };

    const passwordHash = await bcrypt.hash(password, 10);
    const target = { email, purpose: 'userRegisterOtp' as const, issuer: actor.id, role: profile.role };
    if (!(await verifyOtp(target, otp, true))) {
        return { status: 400, message: 'Wrong OTP or expired code' };
    }

    try {
        await User.create({ ...profile, vendorRef: actor._id, password: passwordHash });
    } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 11000) {
            return { status: 409, message: 'User already exists' };
        }
        throw error;
    }

    return { status: 200, message: 'User created successfully' };
}

export async function updateUserDataService(
    actorEmail: string,
    id: unknown,
    details: Omit<UserDataType, 'email'>
): Promise<UserServiceType<unknown>> {
    if (id !== undefined && !isObjectIdOrHexString(id)) {
        return { status: 400, message: 'Invalid user ID' };
    }

    const actor = await User.findOne({ email: actorEmail });
    if (!actor) return { status: 404, message: 'User not found' };

    const editingSelf = id === undefined || id === actor.id;
    if (!editingSelf && !canManageVendors(actor.role)) {
        return { status: 403, message: 'You cannot update this user' };
    }

    const filter = editingSelf ? { _id: actor._id } : { _id: id, vendorRef: actor._id };
    const target = editingSelf ? actor : await User.findOne(filter);
    if (!target) return { status: 404, message: 'User not found' };

    const role = editingSelf ? target.role : details.role;
    const profile = { ...details, email: target.email, role };
    const { error } = validateRegisterUser(profile);
    if (error) return { status: 400, message: error.message };
    if (!editingSelf && (!canAssignRole(actor.role, target.role) || !canAssignRole(actor.role, role))) {
        return { status: 403, message: 'You cannot assign this role' };
    }

    const updates = role === target.role ? profile : { ...profile, sessionVersion: randomUUID() };
    const updatedUser = await User.findOneAndUpdate(
        { ...filter, role: target.role }, updates, { new: true, runValidators: true }
    ).select(publicProfileFields);
    if (!updatedUser) return { status: 409, message: 'User changed. Refresh and try again.' };

    return { status: 200, message: 'User data updated successfully', data: updatedUser };
}

export async function deleteUserDataService({
    email,
    id,
}: {
    email: string;
    id: string;
}): Promise<UserServiceType<never>> {
    if (!isObjectIdOrHexString(id)) return { status: 400, message: 'Invalid user ID' };

    const actor = await User.findOne({ email });
    if (!actor) return { status: 404, message: 'User not found' };
    if (!canManageVendors(actor.role) || id === actor.id) {
        return { status: 403, message: 'You cannot delete this user' };
    }

    const filter = {
        _id: id,
        vendorRef: actor._id,
        ...(actor.role === 'superVendor' ? {} : { role: { $ne: 'superVendor' } }),
    };
    const result = await User.findOneAndDelete(filter);
    if (!result) return { status: 404, message: 'User not found' };

    return { status: 200, message: 'User removed successfully' };
}
