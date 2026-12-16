import mongoose from 'mongoose';
import config from '../config';
import { otpModel } from '../Models/otp.model';
import { Session } from '../Models/session.model';
import { User } from '../Models/user.model';

let connection: Promise<void> | undefined;

export function connectDb(): Promise<void> {
    if (connection) return connection;

    connection = (async () => {
        await mongoose.connect(config.DATABASE_URL, {
            autoIndex: true,
            serverSelectionTimeoutMS: 5_000,
        });
        await Promise.all([otpModel.init(), Session.init(), User.init()]);
    })().catch((error: unknown) => {
        connection = undefined;
        throw error;
    });

    return connection;
}

export async function disconnectDb(): Promise<void> {
    try {
        await mongoose.disconnect();
    } finally {
        connection = undefined;
    }
}
