import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger-output.json';
import routes from './Routes';
import config from './config';
import { connectDb } from './db/db.connect';
import { responseData } from './Utils/responseHandler';
import type { AppError } from './types/error.type';

export const app = express();

if (process.env.VERCEL === '1') app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: config.CLIENT_ORIGIN.filter((origin) => origin !== '*'), credentials: true }));
app.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});
if (!config.IS_TEST) {
    app.use(rateLimit({
        windowMs: 60_000,
        max: 200,
        message: { message: 'Too many requests. Try again in a minute.' },
        standardHeaders: true,
        legacyHeaders: false,
    }));
}
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/health', (_req, res) => {
    res.status(200).json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});
if (!config.IS_TEST) {
    app.use(async (_req, res, next) => {
        try {
            await connectDb();
            next();
        } catch {
            responseData(res, 503, 'Database temporarily unavailable');
        }
    });
}

app.use(routes);
app.use((_req, res) => responseData(res, 404, 'Endpoint not found'));

app.use((error: AppError, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(error);

    const status = error.statusCode ?? error.status;
    if (status === 400) return responseData(res, 400, 'Invalid request body');
    if (status === 413) return responseData(res, 413, 'Request body is too large');
    if (status === 415) return responseData(res, 415, 'Unsupported request encoding');

    console.error(`Unhandled API error during ${req.method}:`, error.name);
    return responseData(res, 500, 'Internal Server Error');
});

export default app;
