import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { APP_ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';

export default function ProtectedRoute({ error, onRetry }: { error: string; onRetry: () => void }) {
    const location = useLocation();
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) return <Outlet />;
    if (!error) return <Navigate to={APP_ROUTES.LOGIN} state={{ from: location }} replace />;

    return (
        <main className="min-h-screen grid place-items-center p-6">
            <div className="text-center">
                <p role="alert">{error}</p>
                <button type="button" className="mt-4 underline" onClick={onRetry}>Retry</button>
            </div>
        </main>
    );
}
