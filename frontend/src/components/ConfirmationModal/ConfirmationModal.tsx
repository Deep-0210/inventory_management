import { useState } from 'react';
import { DialogBody, DialogFooter, DialogHeader } from '@material-tailwind/react';
import { deleteRequest } from '../../Service/Service';
import ThemedDialog from '../common/ThemedDialog';

interface ConfirmationModalProps {
  endpoint: string;
  id?: string;
  title: string;
  message: string;
  onClose: () => void;
  onDeleted: () => void;
}

export default function ConfirmationModal({
  endpoint, id, title, message, onClose, onDeleted,
}: ConfirmationModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    if (!isDeleting) onClose();
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setError('');
    setIsDeleting(true);

    try {
      const response = await deleteRequest(endpoint, id === undefined ? undefined : { id });
      if (response.ok) onDeleted();
      else setError(response.message || 'Could not delete this record.');
    } catch {
      setError('Could not reach the inventory API.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ThemedDialog
      placeholder=""
      open={true}
      size="sm"
      handler={handleClose}
      className="workspace-request-dialog"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="workspace-request-form">
        <DialogHeader placeholder="" className="workspace-request-heading">
          <h2 id="confirm-dialog-title">{title}</h2>
        </DialogHeader>
        <DialogBody placeholder="" className="workspace-request-content">
          <p>{message}</p>
          {error && <p role="alert" className="workspace-request-error mt-3">{error}</p>}
        </DialogBody>
        <DialogFooter placeholder="" className="workspace-request-footer">
          <button type="button" className="workspace-button" onClick={handleClose} disabled={isDeleting}>
            Cancel
          </button>
          <button
            type="button"
            className="workspace-button workspace-button--danger"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </DialogFooter>
      </div>
    </ThemedDialog>
  );
}
