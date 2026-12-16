import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../app';
import config from '../../config';
import { Session } from '../../Models/session.model';
import { User } from '../../Models/user.model';

jest.mock('../../Models/user.model');
jest.mock('../../Models/session.model');

const actor = {
    _id: '507f1f77bcf86cd799439011',
    id: '507f1f77bcf86cd799439011',
    email: 'admin@example.com',
    role: 'adminVendor',
};
const vendorId = '507f1f77bcf86cd799439012';
const profile = { firstName: 'Sam', lastName: 'Chen', city: 'Surat', country: 'India', role: 'vendor' };
const sessionToken = () => jwt.sign({ email: actor.email, sessionVersion: null }, config.JWT_SECRET, {
    subject: actor.id, jwtid: 'integration-session', issuer: 'inventory', audience: 'inventory-api', expiresIn: '2h',
});
const authorize = () => `Bearer ${sessionToken()}`;

describe('User API integration tests', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        (Session.exists as jest.Mock).mockResolvedValue({ _id: 'integration-session' });
        (User.exists as jest.Mock).mockResolvedValue({ _id: actor.id });
    });

    test('should return 200 if user exists', async () => {
        (User.findOne as jest.Mock).mockResolvedValueOnce(actor).mockResolvedValue({ email: 'vendor@example.com' });

        const res = await request(app)
            .post('/auth/users/check-email')
            .set('Authorization', authorize())
            .send({ email: 'vendor@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('User Already Exist');
    });

    test('should return 200 with "New User" if user does not exist', async () => {
        (User.findOne as jest.Mock).mockResolvedValueOnce(actor).mockResolvedValue(null);

        const res = await request(app)
            .post('/auth/users/check-email')
            .set('Authorization', authorize())
            .send({ email: 'new-vendor@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('New User');
    });

    test('should return 400 for invalid email format', async () => {
        (User.findOne as jest.Mock).mockResolvedValue(actor);
        const res = await request(app)
            .post('/auth/users/check-email')
            .set('Authorization', authorize())
            .send({ email: 'invalid-email' });

        expect(res.status).toBe(400);
        expect(typeof res.body.message).toBe('string');
    });

    test('requires a manager for the email availability check', async () => {
        const path = '/auth/users/check-email';
        const data = { email: 'vendor@example.com' };
        expect((await request(app).post(path).send(data)).status).toBe(401);
        (User.findOne as jest.Mock).mockResolvedValue({ ...actor, role: 'vendor' });
        expect((await request(app).post(path).set('Authorization', authorize()).send(data)).status).toBe(403);
        expect(User.findOne).toHaveBeenCalledTimes(1);
    });

    test('requires a trusted origin for cookie-authenticated writes and revokes the session on logout', async () => {
        const cookie = `inventory-session=${sessionToken()}`;
        const blocked = await request(app).post('/auth/logout').set('Cookie', cookie);
        expect(blocked.status).toBe(403);
        expect(Session.deleteOne).not.toHaveBeenCalled();

        const signedOut = await request(app).post('/auth/logout')
            .set('Cookie', cookie).set('Origin', config.CLIENT_ORIGIN[0]);
        expect(signedOut.status).toBe(200);
        expect(Session.deleteOne).toHaveBeenCalledWith({ _id: 'integration-session' });
        expect(signedOut.headers['cache-control']).toBe('no-store');

        (Session.exists as jest.Mock).mockResolvedValue(null);
        const expired = await request(app).get('/auth/me').set('Cookie', cookie);
        expect(expired.status).toBe(401);
    });

    test('sets an HttpOnly session cookie and keeps the token out of the browser sign-in response', async () => {
        const password = 'TestPassword#42';
        const hash = await bcrypt.hash(password, 4);
        (User.findOne as jest.Mock).mockReturnValue({
            select: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({ ...actor, password: hash }) }),
        });

        const signedIn = await request(app).post('/auth/session')
            .set('Origin', config.CLIENT_ORIGIN[0]).send({ email: actor.email, password });

        expect(signedIn.status).toBe(200);
        expect(signedIn.headers['set-cookie'][0]).toMatch(/HttpOnly; SameSite=Strict/);
        expect(signedIn.body).toEqual({ message: 'LogIn successful' });
        expect(Session.create).toHaveBeenCalledWith(expect.objectContaining({ userId: actor.id }));
    });

    test('rejects a session whose account credential version changed', async () => {
        (User.exists as jest.Mock).mockResolvedValue(null);
        const result = await request(app).get('/auth/me').set('Authorization', authorize());

        expect(result.status).toBe(401);
        expect(User.exists).toHaveBeenCalledWith({ _id: actor.id, email: actor.email, sessionVersion: null });
    });

    test('validates login requests at /auth/login', async () => {
        const res = await request(app).post('/auth/login').send({});

        expect(res.status).toBe(400);
        expect(User.findOne).not.toHaveBeenCalled();
    });

    test.each(['/user', '/user/login', '/user/userLogIn', '/login', '/userLogIn'])(
        'returns 404 for the retired POST route %s', async (path) => {
            const res = await request(app).post(path).send({});

            expect(res.status).toBe(404);
            expect(User.findOne).not.toHaveBeenCalled();
        }
    );

    test('updates only the authenticated profile at /auth/me', async () => {
        (User.findOne as jest.Mock).mockResolvedValue(actor);
        (User.findOneAndUpdate as jest.Mock).mockReturnValue({ select: jest.fn().mockResolvedValue(actor) });

        const res = await request(app).patch('/auth/me')
            .set('Authorization', authorize())
            .send({ ...profile, id: vendorId });

        expect(res.status).toBe(200);
        expect(User.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: actor._id, role: actor.role },
            { ...profile, email: actor.email, role: actor.role },
            { new: true, runValidators: true }
        );
    });

    test('updates the managed profile identified by the URL', async () => {
        const vendor = { email: 'vendor@example.com', role: 'vendor' };
        (User.findOne as jest.Mock).mockResolvedValueOnce(actor).mockResolvedValueOnce(vendor);
        (User.findOneAndUpdate as jest.Mock).mockReturnValue({ select: jest.fn().mockResolvedValue(vendor) });

        const res = await request(app).patch(`/auth/users/${vendorId}`)
            .set('Authorization', authorize())
            .send({ ...profile, id: actor.id });

        expect(res.status).toBe(200);
        expect(User.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: vendorId, vendorRef: actor._id, role: vendor.role },
            { ...profile, email: vendor.email },
            { new: true, runValidators: true }
        );
    });

    test('deletes the managed user identified by the URL without a request body', async () => {
        (User.findOne as jest.Mock).mockResolvedValue(actor);
        (User.findOneAndDelete as jest.Mock).mockResolvedValue({ _id: vendorId });

        const res = await request(app).delete(`/auth/users/${vendorId}`).set('Authorization', authorize());

        expect(res.status).toBe(200);
        expect(User.findOneAndDelete).toHaveBeenCalledWith({
            _id: vendorId, vendorRef: actor._id, role: { $ne: 'superVendor' },
        });
    });

    test('super vendors can remove only accounts they directly manage', async () => {
        (User.findOne as jest.Mock).mockResolvedValue({ ...actor, role: 'superVendor' });
        (User.findOneAndDelete as jest.Mock).mockResolvedValue(null);

        const response = await request(app).delete(`/auth/users/${vendorId}`).set('Authorization', authorize());

        expect(response.status).toBe(404);
        expect(User.findOneAndDelete).toHaveBeenCalledWith({ _id: vendorId, vendorRef: actor._id });
    });

    test('super vendors can remove only accounts they directly manage', async () => {
        (User.findOne as jest.Mock).mockResolvedValue({ ...actor, role: 'superVendor' });
        (User.findOneAndDelete as jest.Mock).mockResolvedValue(null);

        const response = await request(app).delete(`/auth/users/${vendorId}`).set('Authorization', authorize());

        expect(response.status).toBe(404);
        expect(User.findOneAndDelete).toHaveBeenCalledWith({ _id: vendorId, vendorRef: actor._id });
    });
});
