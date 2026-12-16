import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import config from '../config';
import { Session } from '../Models/session.model';
import { User } from '../Models/user.model';

const tokenScope = { issuer: 'inventory', audience: 'inventory-api' };
const lifetimeSeconds = 2 * 60 * 60;
export const sessionMaxAge = lifetimeSeconds * 1000;

export async function createSession(userId: string, email: string, sessionVersion: string | null) {
    const sessionId = randomUUID();
    const token = jwt.sign({ email, sessionVersion }, config.JWT_SECRET, {
        ...tokenScope,
        algorithm: 'HS256',
        subject: userId,
        jwtid: sessionId,
        expiresIn: lifetimeSeconds,
    });
    await Session.create({ _id: sessionId, userId, expiresAt: new Date(Date.now() + sessionMaxAge) });
    return token;
}

export async function readSession(token: string) {
    try {
        const payload = jwt.verify(token, config.JWT_SECRET, { ...tokenScope, algorithms: ['HS256'] });
        if (typeof payload !== 'object' || !payload.sub || !payload.jti || typeof payload.email !== 'string'
            || (payload.sessionVersion !== null && typeof payload.sessionVersion !== 'string')) return;

        const session = await Session.exists({ _id: payload.jti, userId: payload.sub, expiresAt: { $gt: new Date() } });
        if (!session) return;

        const account = await User.exists({ _id: payload.sub, email: payload.email, sessionVersion: payload.sessionVersion });
        if (account) return { email: payload.email, sessionId: payload.jti };
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    }
}

export async function revokeSession(sessionId: string) {
    await Session.deleteOne({ _id: sessionId });
}
