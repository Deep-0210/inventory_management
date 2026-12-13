import { lazy, Suspense } from 'react';
import './App.css';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import LogIn from './components/UserLogIn/UserLogIn';
import ForgotPassword from './components/ForgotPassword/ForgotPassword';

import ErrorBoundary from './components/common/ErrorBoundary';
import { ThemeProvider, useTheme } from './components/common/ThemeProvider';
import ProtectedRoute from './components/routes/ProtectedRoute';
import PublicRoute from './components/routes/PublicRoute';
import RoleRoute from './components/routes/RoleRoute';

import { APP_ROUTES } from './constants/routes';
import { USER_ROLES } from './constants/roles';

const VendorList = lazy(() => import('./components/UserMainPage/VendorList'));
const AddStock = lazy(() => import('./components/UserMainPage/AddStock'));
const GetAvailableStock = lazy(() => import('./components/GetAvailableStock/GetAvailableStock'));
const MainLayout = lazy(() => import('./components/layout/MainLayout'));

function AppContent() {
  const { mode } = useTheme();

  return (
    <ErrorBoundary>
      <Router>
        <Suspense fallback={<p className="p-6" role="status">Loading…</p>}>
          <Routes>
            {/* Public Routes (redirect to dashboard if already authenticated) */}
            <Route element={<PublicRoute />}>
              <Route path={APP_ROUTES.ROOT} element={<LogIn />} />
              <Route path={APP_ROUTES.LOGIN} element={<LogIn />} />
              <Route path={APP_ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
              <Route path={APP_ROUTES.FORGOT_PASSWORD_ALIAS} element={<ForgotPassword />} />
            </Route>

            {/* Protected Routes (require auth token) */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path={APP_ROUTES.REQUEST_STOCK} element={<GetAvailableStock />} />

                {/* Role-guarded routes for Admins and Super Vendors */}
                <Route
                  path={APP_ROUTES.ADD_STOCK}
                  element={
                    <RoleRoute allowedRoles={[USER_ROLES.SUPER_VENDOR, USER_ROLES.ADMIN_VENDOR]}>
                      <AddStock />
                    </RoleRoute>
                  }
                />
                <Route
                  path={APP_ROUTES.VENDOR_LIST}
                  element={
                    <RoleRoute allowedRoles={[USER_ROLES.SUPER_VENDOR, USER_ROLES.ADMIN_VENDOR]}>
                      <VendorList />
                    </RoleRoute>
                  }
                />
              </Route>
            </Route>

            {/* Fallback route to prevent broken/blank navigation */}
            <Route path="*" element={<Navigate to={APP_ROUTES.ROOT} replace />} />
          </Routes>
        </Suspense>
      </Router>
      <ToastContainer limit={3} theme={mode} />
    </ErrorBoundary>
  );
}

export default function App() {
  return <ThemeProvider><AppContent /></ThemeProvider>;
}
