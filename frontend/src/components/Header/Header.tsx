import { useState } from 'react';
import { FiBox, FiClipboard, FiLogOut, FiPackage, FiUser, FiUserPlus, FiUsers } from 'react-icons/fi';
import { Link, NavLink } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { getUserRoleLabel } from '../../constants/roles';
import { APP_ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getRequest } from '../../Service/Service';
import { logInUserAction, useAppDispatch } from '../../Store/Index';
import type { LogInUserData } from '../../Types/Types';
import ThemeToggle from '../common/ThemeToggle';
import RegisterUserData from '../UserRegistration/RegisterUserData';
import SignUp from '../UserSignUp/SignUp';

export const Header = () => {
    const dispatch = useAppDispatch();
    const { user, isPrivileged, logout } = useAuth();
    const { showSuccess, showError } = useToast();
    const [openSignUpModal, setOpenSignUpModal] = useState(false);
    const [openProfileModal, setOpenProfileModal] = useState(false);
    const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Profile';

    const refreshUser = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await getRequest<LogInUserData>(API_ENDPOINTS.CURRENT_USER);
            if (response.ok && response.data && token === localStorage.getItem('token')) {
                dispatch(logInUserAction.logInUserData(response.data));
            }
        } catch {
            showError('Could not refresh your profile');
        }
    };

    const handleProfileSaved = () => {
        showSuccess('Profile updated successfully');
        setOpenProfileModal(false);
        void refreshUser();
    };

    return (
        <header className="workspace-header">
            <div className="workspace-container workspace-header-inner">
                <Link className="workspace-brand" to={APP_ROUTES.REQUEST_STOCK}>
                    <span className="workspace-brand-mark"><FiBox aria-hidden="true" /></span>
                    <span>
                        <strong>Deep Inventory</strong>
                        <small>Inventory Management Portal</small>
                    </span>
                </Link>

                <nav aria-label="Main navigation" className="workspace-nav">
                    <NavLink to={APP_ROUTES.REQUEST_STOCK} className="workspace-nav-link">
                        <FiClipboard aria-hidden="true" /> Request stock
                    </NavLink>

                    {isPrivileged && (
                        <>
                            <NavLink to={APP_ROUTES.ADD_STOCK} className="workspace-nav-link">
                                <FiPackage aria-hidden="true" /> Inventory
                            </NavLink>
                            <NavLink to={APP_ROUTES.VENDOR_LIST} className="workspace-nav-link">
                                <FiUsers aria-hidden="true" /> Vendors
                            </NavLink>
                        </>
                    )}
                </nav>

                <div className="workspace-account">
                    <ThemeToggle />
                    {isPrivileged && (
                        <button
                            type="button"
                            className="workspace-header-action"
                            onClick={() => setOpenSignUpModal(true)}
                            aria-label="Create user"
                        >
                            <FiUserPlus aria-hidden="true" /> <span>Create user</span>
                        </button>
                    )}
                    <button
                        type="button"
                        className="workspace-profile"
                        aria-label="View user profile"
                        onClick={() => setOpenProfileModal(true)}
                    >
                        <span className="workspace-avatar"><FiUser aria-hidden="true" /></span>
                        <span className="workspace-profile-details">
                            <strong>{displayName}</strong>
                            <small>{getUserRoleLabel(user?.role)}</small>
                        </span>
                    </button>
                    <button type="button" className="workspace-header-action" aria-label="Log out" onClick={logout}>
                        <FiLogOut aria-hidden="true" /> <span>Log out</span>
                    </button>
                </div>
            </div>

            <SignUp open={openSignUpModal} onClose={() => setOpenSignUpModal(false)} />
            <RegisterUserData
                targetUser={user ?? undefined}
                open={openProfileModal}
                onClose={() => setOpenProfileModal(false)}
                onSaved={handleProfileSaved}
            />
        </header>
    );
};

export default Header;
