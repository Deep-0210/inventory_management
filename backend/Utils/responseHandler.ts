import { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../Middleware/auth.middleware';
import type { UserServiceType } from '../types/user.types';

export const responseData = (
    res: Response,
    statusCode: number,
    message: string,
    data?: unknown
) => res.status(statusCode).json(data === undefined ? { message } : { message, data });

export function handleRequest<T>(action: (req: Request) => Promise<UserServiceType<T>>) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { status, message, data } = await action(req);
            return responseData(res, status, message, data);
        } catch (error) {
            return next(error);
        }
    };
}

export function handleAuthenticatedRequest<T>(
    action: (req: Request, email: string) => Promise<UserServiceType<T>>
) {
    return handleRequest<T>((req: AuthenticatedRequest) => {
        if (!req.user) return Promise.resolve({ status: 401, message: 'Unauthorized Access' });
        return action(req, req.user.email);
    });
}
