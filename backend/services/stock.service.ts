import { isObjectIdOrHexString } from 'mongoose';
import { User } from '../Models/user.model';
import { Stock } from '../Models/stock.model';
import { RequestedStock } from '../Models/stockRequest.model';
import { StockType } from '../types/stock.type';
import { canManageVendors } from '../types/user.types';
import { readCatalogQuantity, validateAddStockData } from '../Validation/ValidateNewStockData';
import { SendStockResponse } from '../View/sendStockResponse';
import { userMail } from './mail.service';

const stockFields = '_id productName productQuantity productPrice';
const requestFields = '_id productName productQuantity productPrice status';
const vendorNotFound = { status: 404, message: 'Vendor data not found' };
const forbidden = { status: 403, message: 'You cannot manage stock for this account' };
const stockNotFound = { status: 404, message: 'Stock item not found' };

export async function getStockService(email: string) {
    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;

    const data = await Stock.find({ vendorId: vendor._id }).select(stockFields).lean();
    return { status: 200, message: 'Stock data fetched successfully', data };
}

export async function getAdminStockService(email: string) {
    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;

    const data = vendor.vendorRef && !vendor.vendorRef.equals(vendor._id)
        ? await Stock.find({ vendorId: vendor.vendorRef }).select(stockFields).lean()
        : [];
    const catalog = data.map((item) => ({
        ...item,
        availableQuantity: readCatalogQuantity(item.productQuantity),
    }));
    return { status: 200, message: 'Admin stock data fetched successfully', data: catalog };
}

async function getReceivedRequests(email: string, pending: boolean) {
    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!canManageVendors(vendor.role)) return forbidden;

    const status = pending ? 'pending' : { $in: ['accepted', 'rejected', 'Accepted', 'Rejected'] };
    const requests = await RequestedStock.find({ attendantId: vendor._id, status })
        .select(`${requestFields} requestedId`)
        .populate<{ requestedId: { firstName: string; lastName: string } | null }>('requestedId', 'firstName lastName -_id')
        .sort({ createdAt: -1 }).lean();
    const data = requests.map(({ requestedId, ...item }) => ({ ...item, requester: requestedId }));
    return { status: 200, message: pending ? 'Pending Stock Data' : 'Responded Stock Data', data };
}

export const getPendingStockRequestedDataService = (email: string) => getReceivedRequests(email, true);
export const getRespondedStockRequestedDataService = (email: string) => getReceivedRequests(email, false);

function validateStockPayload(stock: Omit<StockType, 'email'>) {
    const { error, value } = validateAddStockData(stock);
    return {
        error,
        values: {
            productName: value.productName,
            productQuantity: String(value.productQuantity),
            productPrice: String(value.productPrice),
        },
    };
}

export async function addStockService({ email, ...stock }: StockType) {
    const { error, values } = validateStockPayload(stock);
    if (error) return { status: 400, message: error.message };

    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!canManageVendors(vendor.role)) return forbidden;

    await Stock.create({ ...values, vendorId: vendor._id });
    return { status: 200, message: 'Stock added successfully' };
}

export async function updateStockService({ email, id, ...stock }: StockType & { id: unknown }) {
    if (!isObjectIdOrHexString(id)) return { status: 400, message: 'Invalid stock ID' };

    const { error, values } = validateStockPayload(stock);
    if (error) return { status: 400, message: error.message };

    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!canManageVendors(vendor.role)) return forbidden;

    const data = await Stock.findOneAndUpdate(
        { _id: id, vendorId: vendor._id }, values, { new: true, runValidators: true }
    ).select(stockFields).lean();
    if (!data) return stockNotFound;

    return { status: 200, message: 'Stock updated successfully', data };
}

interface ResponseInput {
    email: string;
    id: unknown;
    status: unknown;
}

export async function respondRequestedStockService({ email, id, status }: ResponseInput) {
    if (!isObjectIdOrHexString(id)) return { status: 400, message: 'Invalid stock request ID' };

    const action = typeof status === 'string' ? status.toLowerCase() : '';
    const accepted = action === 'accept' || action === 'accepted';
    if (!accepted && action !== 'reject' && action !== 'rejected') {
        return { status: 400, message: 'Select Accept or Reject' };
    }

    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!canManageVendors(vendor.role)) return forbidden;

    const request = await RequestedStock.findOneAndUpdate(
        { _id: id, attendantId: vendor._id, status: 'pending' },
        { status: accepted ? 'accepted' : 'rejected' },
        { new: true }
    );
    if (!request) return { status: 404, message: 'Pending stock request not found' };

    try {
        const recipient = await User.findById(request.requestedId);
        if (recipient) {
            await userMail(
                recipient.email,
                vendor.email,
                SendStockResponse(
                    recipient.firstName, recipient.lastName, request.productName,
                    request.productPrice, request.productQuantity, accepted ? 'Accepted' : 'Rejected'
                ),
                `Stock response from ${vendor.firstName} ${vendor.lastName}`
            );
        }
    } catch (error) {
        console.error('Could not notify requester about stock response:', error);
    }

    return { status: 200, message: 'Request updated successfully' };
}

export async function removeStockDataService({ email, id }: { email: string; id: unknown }) {
    if (!isObjectIdOrHexString(id)) return { status: 400, message: 'Invalid stock ID' };

    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!canManageVendors(vendor.role)) return forbidden;

    const deletedStock = await Stock.findOneAndDelete({ _id: id, vendorId: vendor._id });
    if (!deletedStock) return stockNotFound;

    return { status: 200, message: 'Stock deleted successfully' };
}
