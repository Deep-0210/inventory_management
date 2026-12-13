import {
    addStockService,
    getAdminStockService,
    getPendingStockRequestedDataService,
    getRespondedStockRequestedDataService,
    getStockService,
    removeStockDataService,
    respondRequestedStockService,
    updateStockService,
} from '../services/stock.service';
import { handleAuthenticatedRequest } from '../Utils/responseHandler';

export const getStockData = handleAuthenticatedRequest((_req, email) => getStockService(email));
export const getAdminStock = handleAuthenticatedRequest((_req, email) => getAdminStockService(email));
export const getPendingStockRequestedData = handleAuthenticatedRequest((_req, email) =>
    getPendingStockRequestedDataService(email)
);
export const getRespondedStockRequestedData = handleAuthenticatedRequest((_req, email) =>
    getRespondedStockRequestedDataService(email)
);

export const addStock = handleAuthenticatedRequest((req, email) => {
    const { productName, productQuantity, productPrice } = req.body ?? {};
    return addStockService({ email, productName, productQuantity, productPrice });
});

export const updateStock = handleAuthenticatedRequest((req, email) => {
    const { productName, productQuantity, productPrice } = req.body ?? {};
    return updateStockService({ email, id: req.params.stockId, productName, productQuantity, productPrice });
});

export const respondRequestedStock = handleAuthenticatedRequest((req, email) => {
    const { status } = req.body ?? {};
    return respondRequestedStockService({ email, id: req.params.requestId, status });
});

export const removeStockData = handleAuthenticatedRequest((req, email) =>
    removeStockDataService({ email, id: req.params.stockId })
);
