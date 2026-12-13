import { Router } from 'express';
import {
    childVendorList,
    sendStockRequestMail,
    vendorRequestedData,
} from '../Controller/vendor.controller';
import { middleware } from '../Middleware/auth.middleware';

export const vendorRoutes = Router();

vendorRoutes.get('/vendors', middleware, childVendorList);
vendorRoutes.get('/requests', middleware, vendorRequestedData);
vendorRoutes.post('/requests', middleware, sendStockRequestMail);

export default vendorRoutes;
