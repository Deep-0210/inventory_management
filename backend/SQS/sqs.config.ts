import { randomUUID } from 'node:crypto';
import {
    DeleteMessageCommand, ReceiveMessageCommand, SendMessageCommand, SQSClient,
} from '@aws-sdk/client-sqs';
import joi from 'joi';
import { userMail } from '../services/mail.service';
import { ForgetOTPTemplate } from '../View/ForgetOTP';

interface RecoveryEmail {
    otp: string;
    firstName: string;
    lastName: string;
    email: string;
    subject?: string;
}

const recoveryEmailSchema = joi.object<RecoveryEmail>({
    otp: joi.string().pattern(/^\d{6}$/).required(),
    firstName: joi.string().required(),
    lastName: joi.string().required(),
    email: joi.string().email({ tlds: false }).required(),
    subject: joi.string(),
});

function getQueueUrl() {
    const queueUrl = process.env.SQS_QUEUE_URL;
    if (!queueUrl) throw new Error('Set SQS_QUEUE_URL before using the email queue');
    return queueUrl;
}

const client = new SQSClient({});

export async function queuePasswordRecoveryEmail(email: RecoveryEmail): Promise<void> {
    const queueUrl = getQueueUrl();
    await client.send(new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(email),
        ...(queueUrl.endsWith('.fifo') && {
            MessageGroupId: 'inventory-otp',
            MessageDeduplicationId: randomUUID(),
        }),
    }));
}

export async function processEmailQueue(signal: AbortSignal): Promise<void> {
    const queueUrl = getQueueUrl();

    while (!signal.aborted) {
        const { Messages = [] } = await client.send(new ReceiveMessageCommand({
            QueueUrl: queueUrl,
            MaxNumberOfMessages: 1,
            WaitTimeSeconds: 20,
            VisibilityTimeout: 90,
        }), { abortSignal: signal });

        for (const message of Messages) {
            if (signal.aborted) return;
            if (!message.Body || !message.ReceiptHandle) continue;

            try {
                const { error, value: email } = recoveryEmailSchema.validate(JSON.parse(message.Body));
                if (error) {
                    console.error('Invalid recovery email queue message');
                    continue;
                }

                const result = await userMail(
                    email.email, '', ForgetOTPTemplate(email.otp, email.firstName, email.lastName), email.subject
                );
                if (result.response) {
                    await client.send(new DeleteMessageCommand({
                        QueueUrl: queueUrl,
                        ReceiptHandle: message.ReceiptHandle,
                    }));
                }
            } catch {
                console.error('Could not process a recovery email queue message');
            }
        }
    }
}
