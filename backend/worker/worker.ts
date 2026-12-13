import { processEmailQueue } from '../SQS/sqs.config';

if (require.main === module) {
    const controller = new AbortController();
    process.once('SIGTERM', () => controller.abort());
    process.once('SIGINT', () => controller.abort());

    void processEmailQueue(controller.signal).catch((error) => {
        if (controller.signal.aborted) return;
        console.error('Email queue worker stopped:', error instanceof Error ? error.message : 'Unknown error');
        process.exitCode = 1;
    });
}
