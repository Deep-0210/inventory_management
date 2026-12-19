import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector, logInUserAction, selectCurrentUser } from '../Store/Index';
import { USER_ROLES } from '../constants/roles';
import { APP_ROUTES } from '../constants/routes';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { postRequest } from '../Service/Service';
import { useToast } from './useToast';

export const useAuth = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector(selectCurrentUser);
    const { showError } = useToast();

    const isAuthenticated = Boolean(user);
    const role = user?.role;

    const isSuperVendor = role === USER_ROLES.SUPER_VENDOR;
    const isAdminVendor = role === USER_ROLES.ADMIN_VENDOR;
    const isPrivileged = isSuperVendor || isAdminVendor;

    const logout = useCallback(async () => {
        try {
            const response = await postRequest(API_ENDPOINTS.LOGOUT);
            if (response.ok || response.status === 401) {
                dispatch(logInUserAction.clearLogInUserData());
                navigate(APP_ROUTES.LOGIN, { replace: true });
                return;
            }
        } catch {
            // Keep the session visible if the server could not end it.
        }
        showError('Could not sign out. Please try again.');
    }, [dispatch, navigate, showError]);

    return {
        user,
        isAuthenticated,
        isSuperVendor,
        isPrivileged,
        logout,
    };
};
