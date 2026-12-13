import { createHmac, randomInt } from 'node:crypto';
import config from '../config';
import { otpModel } from '../Models/otp.model';
import { userMail } from './mail.service';

type OtpPurpose = 'forgotOtp' | 'userRegisterOtp';

interface OtpTarget {
    email: string;
    purpose: OtpPurpose;
    issuer?: string;
    role?: string;
}

const lifetimeMs = 10 * 60 * 1000;
const maxAttempts = 5;

const getScope = ({ email, purpose, issuer, role }: OtpTarget) =>
    JSON.stringify([purpose, email, issuer, role]);

const getDigest = (scope: string, code: string) =>
    createHmac('sha256', config.JWT_SECRET).update(JSON.stringify([scope, code])).digest('hex');

export async function sendOtp(target: OtpTarget, renderEmail: (code: string) => string) {
    const scope = getScope(target);
    const code = randomInt(100000, 1000000).toString();
    const otp = getDigest(scope, code);

    const replacement = { scope, otp, email: target.email, otpType: target.purpose, attempts: 0 };
    try {
        await otpModel.findOneAndReplace({ scope }, replacement, { upsert: true });
    } catch (error) {
        if (!(error instanceof Error && 'code' in error && error.code === 11000)) throw error;
        await otpModel.findOneAndReplace({ scope }, replacement);
    }

    const sent = await userMail(target.email, config.MAIL.USER, renderEmail(code));
    if (!sent.response) {
        await otpModel.deleteOne({ scope, otp });
    }
    return Boolean(sent.response);
}

export async function verifyOtp(target: OtpTarget, code: string, consume = false) {
    const scope = getScope(target);
    const active = {
        scope,
        createdAt: { $gt: new Date(Date.now() - lifetimeMs) },
        attempts: { $lt: maxAttempts },
    };
    const otp = getDigest(scope, code);
    const match = { ...active, otp };
    const result = consume
        ? await otpModel.findOneAndDelete(match)
        : await otpModel.exists(match);

    if (result) return true;

    await otpModel.updateOne({ ...active, otp: { $ne: otp } }, { $inc: { attempts: 1 } });
    return false;
}
