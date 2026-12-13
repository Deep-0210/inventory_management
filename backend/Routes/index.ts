import { Router } from 'express';
import { authRoutes } from './auth';
import stockRoutes from './stoke.routes';
import vendorRoutes from './vendor.routes';

const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/inventory', vendorRoutes);
routes.use('/stock', stockRoutes);

export default routes;
