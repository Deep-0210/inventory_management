import { lazy, Suspense, useEffect, useState } from 'react';
import './App.css';
import { BrowserRouter as Router, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import LandingPage from './components/LandingPage';

import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingIndicator from './components/common/LoadingIndicator';
import { ThemeProvider, useTheme } from './components/common/ThemeProvider';
import ProtectedRoute from './components/routes/ProtectedRoute';
import PublicRoute from './components/routes/PublicRoute';
import RoleRoute from './components/routes/RoleRoute';

import { APP_ROUTES } from './constants/routes';
import { API_ENDPOINTS } from './constants/apiEndpoints';
import { USER_ROLES } from './constants/roles';
import { getRequest } from './Service/Service';
import { logInUserAction, useAppDispatch } from './Store/Index';
import type { LogInUserData } from './Types/Types';

const LogIn = lazy(() => import('./components/UserLogIn/UserLogIn'));
const ForgotPassword = lazy(() => import('./components/ForgotPassword/ForgotPassword'));
const VendorList = lazy(() => import('./components/UserMainPage/VendorList'));
const AddStock = lazy(() => import('./components/UserMainPage/AddStock'));
const GetAvailableStock = lazy(() => import('./components/GetAvailableStock/GetAvailableStock'));
const MainLayout = lazy(() => import('./components/layout/MainLayout'));

const titles: Record<string, string> = {
  [APP_ROUTES.ROOT]: 'Deep Inventory | Inventory Management Software for Vendors',
  [APP_ROUTES.LOGIN]: 'Sign in | Deep Inventory',
  [APP_ROUTES.FORGOT_PASSWORD]: 'Reset password | Deep Inventory',
  [APP_ROUTES.FORGOT_PASSWORD_ALIAS]: 'Reset password | Deep Inventory',
  [APP_ROUTES.REQUEST_STOCK]: 'Stock requests | Deep Inventory',
  [APP_ROUTES.ADD_STOCK]: 'Manage stock | Deep Inventory',
  [APP_ROUTES.VENDOR_LIST]: 'Vendor accounts | Deep Inventory',
};

function AppContent() {
  const { pathname } = useLocation();
  const page = pathname.toLowerCase().replace(/\/+$/, '') || APP_ROUTES.ROOT;
  const { mode } = useTheme();
  const dispatch = useAppDispatch();
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const restoreSession = async () => {
      try {
        const response = await getRequest<LogInUserData>(API_ENDPOINTS.CURRENT_USER, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.ok && response.data) {
          dispatch(logInUserAction.logInUserData(response.data));
        } else if (response.status !== 401 && response.status !== 404) {
          setSessionError(response.message || 'Could not load your account.');
        }
      } catch {
        if (!controller.signal.aborted) setSessionError('Could not reach the inventory API.');
      } finally {
        if (!controller.signal.aborted) setCheckingSession(false);
      }
    };
    void restoreSession();
    return () => controller.abort();
  }, [attempt, dispatch]);

  useEffect(() => {
    try {
      localStorage.removeItem('token');
    } catch {
      // The app can sign in when browser storage is restricted.
    }
  }, []);

  const retrySession = () => {
    setSessionError('');
    setCheckingSession(true);
    setAttempt((previous) => previous + 1);
  };

  return (
    <ErrorBoundary>
      <Helmet><title>{titles[page] ?? 'Page not found | Deep Inventory'}</title></Helmet>
      {checkingSession && page !== APP_ROUTES.ROOT ? (
        <LoadingIndicator label="Loading your account" fullPage />
      ) : (
        <Suspense fallback={<LoadingIndicator label="Loading page" fullPage />}>
          <Routes>
            {/* Public Routes (redirect to dashboard if already authenticated) */}
            <Route element={<PublicRoute />}>
              <Route path={APP_ROUTES.ROOT} element={<LandingPage />} />
              <Route path={APP_ROUTES.LOGIN} element={<LogIn />} />
              <Route path={APP_ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
              <Route path={APP_ROUTES.FORGOT_PASSWORD_ALIAS} element={<ForgotPassword />} />
            </Route>

            <Route element={<ProtectedRoute error={sessionError} onRetry={retrySession} />}>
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

            <Route path="*" element={
              <main className="grid min-h-screen place-content-center gap-5 text-center">
                <h1 className="text-3xl font-bold">404 — Page not found</h1>
                <Link className="underline" to={APP_ROUTES.ROOT}>Return to Deep Inventory</Link>
              </main>
            } />
          </Routes>
        </Suspense>
      )}
      <ToastContainer limit={3} theme={mode} />
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider><Router><AppContent /></Router></ThemeProvider>
    </HelmetProvider>
  );
}
