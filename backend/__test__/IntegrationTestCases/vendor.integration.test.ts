import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';
import { app } from '../../app';
import config from '../../config';
import { otpModel } from '../../Models/otp.model';
import { Stock } from '../../Models/stock.model';
import { Session } from '../../Models/session.model';
import { RequestedStock } from '../../Models/stockRequest.model';
import { User } from '../../Models/user.model';
import { userMail } from '../../services/mail.service';

jest.mock('../../Models/otp.model');
jest.mock('../../Models/stock.model');
jest.mock('../../Models/session.model');
jest.mock('../../Models/stockRequest.model');
jest.mock('../../Models/user.model');
jest.mock('../../services/mail.service');

const adminId = new Types.ObjectId();
const vendorId = new Types.ObjectId();
const itemId = new Types.ObjectId();
const requestId = new Types.ObjectId();
const admin = {
    _id: adminId, id: adminId.toString(), email: 'admin@example.com',
    firstName: 'Alex', lastName: 'King', role: 'adminVendor',
};
const vendor = {
    _id: vendorId, vendorRef: adminId, email: 'vendor@example.com',
    firstName: 'Sam', lastName: 'Chen', role: 'vendor',
};
const authorize = (email: string) => 'Bearer ' + jwt.sign({ email, sessionVersion: null }, config.JWT_SECRET, {
    subject: (email === admin.email ? adminId : vendorId).toString(), jwtid: 'integration-session',
    issuer: 'inventory', audience: 'inventory-api', expiresIn: '2h',
});

beforeEach(() => {
    jest.resetAllMocks();
    (Session.exists as jest.Mock).mockResolvedValue({ _id: 'integration-session' });
    (User.exists as jest.Mock).mockResolvedValue({ _id: adminId });
    jest.mocked(userMail).mockResolvedValue({ response: false });
});

test.each(['25', '25 kg'])('writes a pending request against %s in stock even when email is unavailable', async (availableQuantity) => {
    (User.findOne as jest.Mock).mockResolvedValue(vendor);
    (User.findById as jest.Mock).mockResolvedValue(admin);
    (Stock.findOne as jest.Mock).mockResolvedValue({
        productName: 'Packing tape', productPrice: '2.50', productQuantity: availableQuantity,
    });
    (RequestedStock.create as jest.Mock).mockResolvedValue({ id: requestId.toString() });

    const result = await request(app).post('/inventory/requests')
        .set('Authorization', authorize(vendor.email))
        .send({ stockId: itemId.toString(), productName: 'Other name', productPrice: '1', productQuantity: '4' });

    expect(result.status).toBe(200);
    expect(Stock.findOne).toHaveBeenCalledWith({ _id: itemId.toString(), vendorId: adminId });
    expect(RequestedStock.create).toHaveBeenCalledWith({
        requestedId: vendorId,
        attendantId: adminId,
        productName: 'Packing tape',
        productPrice: '2.50',
        productQuantity: '4',
    });
    expect(userMail).toHaveBeenCalledTimes(1);
});

test('responds only to a pending request assigned to the authenticated vendor', async () => {
    (User.findOne as jest.Mock).mockResolvedValue(admin);
    (RequestedStock.findOneAndUpdate as jest.Mock).mockResolvedValueOnce(null);

    const result = await request(app).patch(`/stock/requests/${requestId.toString()}`)
        .set('Authorization', authorize(admin.email))
        .send({ status: 'accept' });

    expect(result.status).toBe(404);
    expect(RequestedStock.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: requestId.toString(), attendantId: adminId, status: 'pending' },
        { status: 'accepted' },
        { new: true }
    );
    expect(userMail).not.toHaveBeenCalled();
});

test('allows only stock managers to add inventory', async () => {
    (User.findOne as jest.Mock).mockResolvedValue(vendor);

    const result = await request(app).post('/stock/items')
        .set('Authorization', authorize(vendor.email))
        .send({ productName: 'Packing tape', productPrice: '2.50', productQuantity: '4' });

    expect(result.status).toBe(403);
    expect(Stock.create).not.toHaveBeenCalled();
});

test('rejects an invitation above the issuer role', async () => {
    (User.findOne as jest.Mock).mockResolvedValue(admin);

    const result = await request(app).post('/auth/users/invitations')
        .set('Authorization', authorize(admin.email))
        .send({
            email: 'new-vendor@example.com',
            firstName: 'Taylor',
            lastName: 'Singh',
            country: 'India',
            city: 'Pune',
            role: 'superVendor',
        });

    expect(result.status).toBe(403);
    expect(otpModel.findOneAndReplace).not.toHaveBeenCalled();
    expect(userMail).not.toHaveBeenCalled();
});

test('handles an invalid body and unknown route consistently', async () => {
    const invalidBody = await request(app).post('/auth/users/check-email')
        .set('Content-Type', 'application/json')
        .send('{');
    const unknownRoute = await request(app).get('/auth/unknown');

    expect(invalidBody.status).toBe(400);
    expect(invalidBody.body).toEqual({ message: 'Invalid request body' });
    expect(unknownRoute.status).toBe(404);
});

test('updates and deletes a stock item identified by the URL', async () => {
    (User.findOne as jest.Mock).mockResolvedValue(admin);
    (Stock.findOneAndUpdate as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
            lean: jest.fn().mockResolvedValue({
                _id: itemId.toString(),
                productName: 'Packing tape',
                productQuantity: '30',
                productPrice: '3.00',
            }),
        }),
    });
    (Stock.findOneAndDelete as jest.Mock).mockResolvedValue({ _id: itemId.toString() });

    const updateResult = await request(app).patch(`/stock/items/${itemId.toString()}`)
        .set('Authorization', authorize(admin.email))
        .send({ productName: 'Packing tape', productPrice: '3.00', productQuantity: '30' });
    const deleteResult = await request(app).delete(`/stock/items/${itemId.toString()}`)
        .set('Authorization', authorize(admin.email));

    expect(updateResult.status).toBe(200);
    expect(Stock.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: itemId.toString(), vendorId: adminId },
        { productName: 'Packing tape', productQuantity: '30', productPrice: '3' },
        { new: true, runValidators: true }
    );
    expect(deleteResult.status).toBe(200);
    expect(Stock.findOneAndDelete).toHaveBeenCalledWith({ _id: itemId.toString(), vendorId: adminId });
});

test.each([
    ['get', '/getVendorList'],
    ['get', '/getStockData'],
    ['post', '/stock/addStock'],
    ['put', '/answerRequestedStock'],
] as const)('returns 404 for the retired %s route %s', async (method, path) => {
    const res = await request(app)[method](path);

    expect(res.status).toBe(404);
});
