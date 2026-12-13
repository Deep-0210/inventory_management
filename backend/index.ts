import { app } from './app';
import config from './config';
import { connectDb, disconnectDb } from './db/db.connect';

async function startServer() {
    await connectDb();

    const server = app.listen(config.PORT, () => {
        console.info(`Inventory API listening on port ${config.PORT}`);
    });

    server.on('error', (error) => {
        console.error('Could not listen for HTTP requests:', error);
        void disconnectDb().finally(() => process.exit(1));
    });

    let closing = false;
    const shutdown = () => {
        if (closing) return;
        closing = true;

        const deadline = setTimeout(() => process.exit(1), 10_000);
        deadline.unref();

        server.close((error) => {
            if (error) console.error('Could not close the HTTP server:', error);
            void disconnectDb()
                .then(() => process.exit(error ? 1 : 0))
                .catch((databaseError) => {
                    console.error('Could not close the database connection:', databaseError);
                    process.exit(1);
                });
        });
    };

    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
}

if (require.main === module) {
    void startServer().catch((error) => {
        console.error('Could not start the inventory API:', error);
        void disconnectDb().finally(() => process.exit(1));
    });
}

export { app };
export default app;
