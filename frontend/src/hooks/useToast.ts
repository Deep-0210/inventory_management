import { useCallback } from 'react';
import { toast, ToastOptions } from 'react-toastify';

const defaultOptions: ToastOptions = {
    position: 'bottom-left',
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
};

export const useToast = () => {
    const showSuccess = useCallback((message: string, options?: ToastOptions) => {
        if (!message) return;
        toast.success(message, { ...defaultOptions, ...options });
    }, []);

    const showError = useCallback((message: string, options?: ToastOptions) => {
        if (!message) return;
        toast.error(message, { ...defaultOptions, ...options });
    }, []);

    const showInfo = useCallback((message: string, options?: ToastOptions) => {
        if (!message) return;
        toast.info(message, { ...defaultOptions, ...options });
    }, []);

    return {
        showSuccess,
        showError,
        showInfo,
    };
};
