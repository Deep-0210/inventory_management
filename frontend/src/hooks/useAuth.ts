import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector, logInUserAction, selectCurrentUser } from '../Store/Index';
import { USER_ROLES } from '../constants/roles';
import { APP_ROUTES } from '../constants/routes';

export const useAuth = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector(selectCurrentUser);
    const token = localStorage.getItem('token');

    const isAuthenticated = Boolean(token);
    const role = user?.role;

    const isSuperVendor = role === USER_ROLES.SUPER_VENDOR;
    const isAdminVendor = role === USER_ROLES.ADMIN_VENDOR;
    const isPrivileged = isSuperVendor || isAdminVendor;

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        dispatch(logInUserAction.clearLogInUserData());
        navigate(APP_ROUTES.ROOT, { replace: true });
    }, [dispatch, navigate]);

    return {
        user,
        token,
        isAuthenticated,
        isSuperVendor,
        isPrivileged,
        logout,
    };
};
