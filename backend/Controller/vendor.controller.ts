import {
    childVendorListService,
    sendStockRequestMailService,
    vendorRequestedDataService,
} from '../services/vendor.service';
import { handleAuthenticatedRequest } from '../Utils/responseHandler';

export const childVendorList = handleAuthenticatedRequest((_req, email) => childVendorListService(email));
export const vendorRequestedData = handleAuthenticatedRequest((_req, email) => vendorRequestedDataService(email));

export const sendStockRequestMail = handleAuthenticatedRequest((req, email) => {
    const { productName, productPrice, productQuantity, stockId, _id } = req.body ?? {};
    return sendStockRequestMailService({
        email, productName, productPrice, productQuantity, stockId: stockId ?? _id,
    });
});
