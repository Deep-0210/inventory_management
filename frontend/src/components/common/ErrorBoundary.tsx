import { Component, ErrorInfo, ReactNode } from 'react';
import { APP_ROUTES } from '../../constants/routes';
import { Button } from '@material-tailwind/react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.assign(APP_ROUTES.ROOT);
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="signUpCard min-h-screen w-full flex items-center justify-center p-6 text-white">
          <div className="max-w-md w-full bg-[rgb(3,29,78)] border-2 border-red-500/50 rounded-xl p-8 shadow-2xl text-center">
            <div className="text-red-400 text-5xl mb-4 font-bold">!</div>
            <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
            <p className="text-gray-300 text-sm mb-6">
              An unexpected application error occurred. We apologize for the inconvenience.
            </p>
            {this.state.error && (
              <pre className="text-xs text-left bg-black/40 p-3 rounded mb-6 overflow-x-auto text-red-300 max-h-32">
                {this.state.error.message}
              </pre>
            )}
            <Button
              placeholder="returnHome"
              color="green"
              onClick={this.handleReset}
              className="px-6 py-2"
            >
              Return to Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
