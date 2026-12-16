import './LoadingIndicator.css';

interface LoadingIndicatorProps {
    label: string;
    fullPage?: boolean;
}

export default function LoadingIndicator({ label, fullPage = false }: LoadingIndicatorProps) {
    return (
        <div className={fullPage ? 'loading-indicator loading-indicator--page' : 'loading-indicator'} role="status">
            <span className="loading-indicator-tile" aria-hidden="true">
                <span className="loading-indicator-ring" />
            </span>
            <span className="sr-only">{label}</span>
        </div>
    );
}
