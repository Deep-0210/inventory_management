import { Router } from 'express';
import {
    addStock,
    getAdminStock,
    getPendingStockRequestedData,
    getRespondedStockRequestedData,
    getStockData,
    removeStockData,
    respondRequestedStock,
    updateStock,
} from '../Controller/stock.controller';
import { middleware } from '../Middleware/auth.middleware';

export const stockRoutes = Router();

stockRoutes.get('/items', middleware, getStockData);
stockRoutes.get('/parent-items', middleware, getAdminStock);
stockRoutes.post('/items', middleware, addStock);
stockRoutes.patch('/items/:stockId', middleware, updateStock);
stockRoutes.delete('/items/:stockId', middleware, removeStockData);

stockRoutes.get('/requests/pending', middleware, getPendingStockRequestedData);
stockRoutes.get('/requests/responded', middleware, getRespondedStockRequestedData);
stockRoutes.patch('/requests/:requestId', middleware, respondRequestedStock);

export default stockRoutes;
