import type { CookieOptions, NextFunction, Request, Response } from 'express';
import config from '../config';
import { readSession } from '../services/session.service';
import { responseData } from '../Utils/responseHandler';

export interface AuthenticatedRequest extends Request {
    user?: { email: string; sessionId: string };
}

export const sessionCookieName = config.SECURE_COOKIES ? '__Host-inventory-session' : 'inventory-session';
export const sessionCookieOptions: CookieOptions = {
    httpOnly: true, secure: config.SECURE_COOKIES, sameSite: 'strict', path: '/',
};

export function requireBrowserOrigin(req: Request, res: Response, next: NextFunction) {
    const origin = req.get('origin');
    if (!origin || !config.CLIENT_ORIGIN.includes(origin)) {
        return responseData(res, 403, 'Unapproved browser origin');
    }
    return next();
}

export async function middleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const authorization = req.get('authorization');
    const headerToken = authorization ? /^Bearer\s+(\S+)$/i.exec(authorization)?.[1] : req.get('token');
    const prefix = `${sessionCookieName}=`;
    const cookie = req.get('cookie')?.split(';').map((item) => item.trim()).find((item) => item.startsWith(prefix));
    const token = headerToken ?? cookie?.slice(prefix.length);
    if (!token) return responseData(res, 401, 'Unauthorized Access: Token required');

    try {
        const session = await readSession(token);
        if (!session) return responseData(res, 401, 'Unauthorized Access');
        req.user = session;
        return headerToken || ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
            ? next() : requireBrowserOrigin(req, res, next);
    } catch (error) {
        return next(error);
    }
}

export default middleware;
