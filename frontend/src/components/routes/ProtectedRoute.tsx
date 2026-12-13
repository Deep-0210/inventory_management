import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { APP_ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { getRequest } from '../../Service/Service';
import { logInUserAction, useAppDispatch } from '../../Store/Index';
import { LogInUserData } from '../../Types/Types';

export default function ProtectedRoute() {
    const location = useLocation();
    const dispatch = useAppDispatch();
    const { token, logout } = useAuth();
    const [loadedToken, setLoadedToken] = useState<string>();
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!token) return;

        const controller = new AbortController();
        const loadUser = async () => {
            try {
                const response = await getRequest<LogInUserData>(
                    API_ENDPOINTS.CURRENT_USER, { signal: controller.signal }
                );
                if (controller.signal.aborted) return;
                if (response.status === 401 || response.status === 404) {
                    logout();
                } else if (response.ok && response.data) {
                    dispatch(logInUserAction.logInUserData(response.data));
                    setLoadedToken(token);
                } else {
                    setError(response.message || 'Could not load your account.');
                }
            } catch {
                if (!controller.signal.aborted) setError('Could not reach the inventory API.');
            }
        };

        void loadUser();
        return () => controller.abort();
    }, [attempt, dispatch, logout, token]);

    if (!token) return <Navigate to={APP_ROUTES.ROOT} state={{ from: location }} replace />;
    if (loadedToken === token) return <Outlet />;

    return (
        <main className="min-h-screen grid place-items-center p-6">
            {error ? (
                <div className="text-center">
                    <p role="alert">{error}</p>
                    <div className="mt-4 flex justify-center gap-4">
                        <button type="button" className="underline" onClick={() => {
                            setError('');
                            setAttempt((previous) => previous + 1);
                        }}>Retry</button>
                        <button type="button" className="underline" onClick={logout}>Log out</button>
                    </div>
                </div>
            ) : <p role="status">Loading your account…</p>}
        </main>
    );
}
