import { isObjectIdOrHexString } from 'mongoose';
import { RequestedStock } from '../Models/stockRequest.model';
import { Stock } from '../Models/stock.model';
import { User } from '../Models/user.model';
import { canManageVendors } from '../types/user.types';
import { readCatalogQuantity, validateStockQuantity } from '../Validation/ValidateNewStockData';
import { SendStockRequest } from '../View/sendStockRequest';
import { userMail } from './mail.service';

const vendorNotFound = { status: 404, message: 'Vendor data not found' };

export async function childVendorListService(email: string) {
    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!canManageVendors(vendor.role)) {
        return { status: 403, message: 'You cannot view the vendor list' };
    }

    const data = await User.find({ vendorRef: vendor._id, _id: { $ne: vendor._id } })
        .select('_id firstName lastName email role country city').lean();
    return { status: 200, message: 'Child vendors fetched successfully', data };
}

interface StockRequestInput {
    email: string;
    stockId?: unknown;
    productName?: unknown;
    productPrice?: unknown;
    productQuantity: unknown;
}

export async function sendStockRequestMailService(input: StockRequestInput) {
    const { stockId, productName, productPrice, email } = input;
    const { error, value: quantity } = validateStockQuantity(input.productQuantity);
    if (error) return { status: 400, message: 'Enter a positive whole quantity' };

    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;
    if (!vendor.vendorRef || vendor.vendorRef.equals(vendor._id)) {
        return { status: 400, message: 'This account has no parent vendor' };
    }

    let itemFilter;
    if (stockId !== undefined) {
        if (!isObjectIdOrHexString(stockId)) return { status: 400, message: 'Invalid stock ID' };
        itemFilter = { _id: stockId };
    } else {
        if (typeof productName !== 'string' || typeof productPrice !== 'string') {
            return { status: 400, message: 'Select a stock item' };
        }
        itemFilter = { productName, productPrice };
    }

    const [parent, item] = await Promise.all([
        User.findById(vendor.vendorRef),
        Stock.findOne({ ...itemFilter, vendorId: vendor.vendorRef }),
    ]);
    if (!parent || !item) return { status: 404, message: 'Stock item not found in the parent catalog' };

    const availableQuantity = readCatalogQuantity(item.productQuantity);
    if (availableQuantity === undefined || quantity > availableQuantity) {
        return { status: 400, message: 'Requested quantity exceeds available stock' };
    }

    const request = await RequestedStock.create({
        requestedId: vendor._id,
        attendantId: parent._id,
        productName: item.productName,
        productPrice: item.productPrice,
        productQuantity: String(quantity),
    });

    await userMail(
        parent.email,
        vendor.email,
        SendStockRequest(parent.firstName, parent.lastName, item.productName, item.productPrice, String(quantity)),
        `Stock request from ${vendor.firstName} ${vendor.lastName}`
    );

    return { status: 200, message: 'Request sent successfully', data: { id: request.id } };
}

export async function vendorRequestedDataService(email: string) {
    const vendor = await User.findOne({ email });
    if (!vendor) return vendorNotFound;

    const data = await RequestedStock.find({ requestedId: vendor._id })
        .select('_id productName productQuantity productPrice status').sort({ createdAt: -1 }).lean();
    return { status: 200, message: 'All stock data fetched successfully', data };
}
