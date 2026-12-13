import { Navigate, Outlet } from 'react-router-dom';
import { APP_ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';

export default function PublicRoute() {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Navigate to={APP_ROUTES.REQUEST_STOCK} replace /> : <Outlet />;
}
