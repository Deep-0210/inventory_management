import { useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface MessageProps {
  successMessage?: string;
  errorMessage?: string;
}

export default function Message({ successMessage, errorMessage }: Readonly<MessageProps>) {
  useEffect(() => {
    if (successMessage && successMessage.trim().length > 0) {
      toast.success(successMessage, {
        position: 'bottom-left',
        autoClose: 3000,
      });
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage && errorMessage.trim().length > 0) {
      toast.error(errorMessage, {
        position: 'bottom-left',
        autoClose: 3000,
      });
    }
  }, [errorMessage]);

  return null;
}
