import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import config from '../config';
import { responseData } from '../Utils/responseHandler';

export interface AuthenticatedRequest extends Request {
    user?: { email: string };
}

export function middleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const authorization = req.get('authorization');
    const token = authorization ? /^Bearer\s+(\S+)$/i.exec(authorization)?.[1] : req.get('token');
    if (!token) return responseData(res, 401, 'Unauthorized Access: Token required');

    try {
        const payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
        if (typeof payload === 'object' && typeof payload.email === 'string' && payload.email) {
            req.user = { email: payload.email };
            return next();
        }
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) return next(error);
    }

    return responseData(res, 401, 'Unauthorized Access');
}

export default middleware;
