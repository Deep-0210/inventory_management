import { randomBytes } from 'node:crypto';
import { basename, dirname, join } from 'node:path';
import dotenv from 'dotenv';

const configParent = dirname(__dirname);
const backendDirectory = basename(configParent) === 'dist' ? dirname(configParent) : configParent;
dotenv.config({ path: join(backendDirectory, '.env') });

const isTest = process.env.NODE_ENV === 'test';
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
const jwtSecret = process.env.JWT_SECRETE_KEY
    || (isTest ? randomBytes(32).toString('hex') : undefined);

if (!jwtSecret) {
    throw new Error('Set JWT_SECRETE_KEY before starting the API');
}
if (isProduction && Buffer.byteLength(jwtSecret) < 32) {
    throw new Error('JWT_SECRETE_KEY must be at least 32 bytes in production');
}

const port = Number(process.env.Server_Port || 3005);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Server_Port must be an integer from 1 to 65535');
}

function withInventoryDatabase(uri: string) {
    const match = /^(mongodb(?:\+srv)?:\/\/[^/?]+)\/?(\?.*)?$/.exec(uri);
    return match ? match[1] + '/inventory' + (match[2] ?? '') : uri;
}

export const config = {
    PORT: port,
    DATABASE_URL: process.env.Database_Connection
        ? withInventoryDatabase(process.env.Database_Connection)
        : 'mongodb://127.0.0.1:27017/inventory',
    JWT_SECRET: jwtSecret,
    CLIENT_ORIGIN: process.env.CLIENT_ORIGIN?.split(',').map((origin) => origin.trim()).filter(Boolean)
        || (isProduction ? ['https://deep-inventory.vercel.app'] : ['http://localhost:3000', 'http://127.0.0.1:3000']),
    MAIL: {
        USER: process.env.Mail_Email || '',
        PASS: process.env.Mail_Secret || '',
        SUBJECT: process.env.Mail_Subject || 'OTP from Inventory Management',
    },
    IS_TEST: isTest,
    SECURE_COOKIES: isProduction,
};

export default config;
