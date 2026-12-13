import type { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';
import { APP_ROUTES } from '../../constants/routes';
import { UserRole } from '../../constants/roles';
import { useAppSelector, selectCurrentUser } from '../../Store/Index';

interface RoleRouteProps {
    allowedRoles: readonly UserRole[];
    children: ReactElement;
}

export default function RoleRoute({ allowedRoles, children }: RoleRouteProps) {
    const user = useAppSelector(selectCurrentUser);
    return allowedRoles.some((role) => role === user?.role)
        ? children
        : <Navigate to={APP_ROUTES.REQUEST_STOCK} replace />;
}
