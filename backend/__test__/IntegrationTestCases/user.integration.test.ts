import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../app';
import config from '../../config';
import { User } from '../../Models/user.model';

jest.mock('../../Models/user.model');

const actor = {
    _id: '507f1f77bcf86cd799439011',
    id: '507f1f77bcf86cd799439011',
    email: 'admin@example.com',
    role: 'adminVendor',
};
const vendorId = '507f1f77bcf86cd799439012';
const profile = { firstName: 'Sam', lastName: 'Chen', city: 'Surat', country: 'India', role: 'vendor' };
const authorize = () => `Bearer ${jwt.sign({ email: actor.email }, config.JWT_SECRET)}`;

describe('User API integration tests', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    test('should return 200 if user exists', async () => {
        (User.findOne as jest.Mock).mockResolvedValue({ email: 'vendor@example.com' });

        const res = await request(app)
            .post('/auth/users/check-email')
            .send({ email: 'vendor@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('User Already Exist');
    });

    test('should return 200 with "New User" if user does not exist', async () => {
        (User.findOne as jest.Mock).mockResolvedValue(null);

        const res = await request(app)
            .post('/auth/users/check-email')
            .send({ email: 'new-vendor@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('New User');
    });

    test('should return 400 for invalid email format', async () => {
        const res = await request(app)
            .post('/auth/users/check-email')
            .send({ email: 'invalid-email' });

        expect(res.status).toBe(400);
        expect(typeof res.body.message).toBe('string');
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
});
