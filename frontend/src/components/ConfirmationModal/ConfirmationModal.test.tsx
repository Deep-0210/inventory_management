import { fireEvent, render, screen } from '@testing-library/react';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { deleteRequest } from '../../Service/Service';
import ConfirmationModal from './ConfirmationModal';

jest.mock('../../Service/Service');

test('keeps the dialog open if deleting the record fails', async () => {
  const endpoint = API_ENDPOINTS.USER('vendor-id');
  const onDeleted = jest.fn();
  jest.mocked(deleteRequest).mockResolvedValue({
    ok: false,
    status: 403,
    message: 'You cannot delete this user',
  });

  render(
    <ConfirmationModal
      endpoint={endpoint}
      title="Remove Vendor"
      message="Remove this vendor?"
      onClose={jest.fn()}
      onDeleted={onDeleted}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('You cannot delete this user');
  expect(deleteRequest).toHaveBeenCalledWith(endpoint, undefined);
  expect(onDeleted).not.toHaveBeenCalled();
});
