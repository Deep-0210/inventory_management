import nodemailer from 'nodemailer';
import config from '../config';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: config.MAIL.USER, pass: config.MAIL.PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
});

export const userMail = async (
    toEmail: string,
    replyTo: string,
    template: string,
    subject = config.MAIL.SUBJECT
): Promise<{ response: string | false }> => {
    if (!config.MAIL.USER || !config.MAIL.PASS) return { response: false };

    try {
        const result = await transporter.sendMail({
            from: config.MAIL.USER,
            replyTo: replyTo || undefined,
            to: toEmail,
            subject,
            html: template,
        });
        return { response: result.response };
    } catch (error) {
        console.error('Could not deliver email:', error instanceof Error ? error.message : 'Unknown error');
        return { response: false };
    }
};

export default userMail;
