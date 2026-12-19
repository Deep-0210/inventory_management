import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import store, { logInUserAction } from './Store/Index';
import * as api from './Service/Service';
import { API_ENDPOINTS } from './constants/apiEndpoints';
import { USER_ROLES } from './constants/roles';
import { APP_ROUTES } from './constants/routes';
import App from './App';

beforeEach(() => {
  window.history.replaceState({}, '', APP_ROUTES.LOGIN);
  jest.spyOn(api, 'getRequest').mockResolvedValue({ ok: false, status: 401, message: 'Signed out' });
});

afterEach(() => {
  jest.restoreAllMocks();
  localStorage.clear();
  store.dispatch(logInUserAction.clearLogInUserData());
  window.history.replaceState({}, '', APP_ROUTES.ROOT);
});

test('shows public content while the session request is pending', () => {
  window.history.replaceState({}, '', APP_ROUTES.ROOT);
  jest.spyOn(api, 'getRequest').mockImplementation(() => new Promise(() => {}));
  render(<Provider store={store}><App /></Provider>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Inventory management software for vendors/i);
});

test('keeps a missing URL and offers a way home', async () => {
  window.history.replaceState({}, '', '/missing-link');
  render(<Provider store={store}><App /></Provider>);
  expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/missing-link');
  expect(screen.getByRole('link', { name: /return/i })).toHaveAttribute('href', APP_ROUTES.ROOT);
});

test('offers sign-in from the public homepage', async () => {
  window.history.replaceState({}, '', APP_ROUTES.ROOT);
  render(<Provider store={store}><App /></Provider>);
  const links = await screen.findAllByRole('link', { name: /sign in/i });
  expect(links).toHaveLength(3);
  links.forEach(link => expect(link).toHaveAttribute('href', APP_ROUTES.LOGIN));
  fireEvent.click(links[0]);
  expect(await screen.findByLabelText('Email address')).toBeInTheDocument();
  expect(window.location.pathname).toBe(APP_ROUTES.LOGIN);
  await waitFor(() => expect(document.title).toBe('Sign in | Deep Inventory'));
});

test('shows one sign-in form and explains the available account roles', async () => {
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Access guide' })).toHaveAttribute('href', '#access-guide');
  expect(screen.getByRole('heading', { name: 'Vendor' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Admin vendor' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Super vendor' })).toBeInTheDocument();
});

test('defaults to dark mode and remembers light mode when sign-in reopens', async () => {
  const firstVisit = render(<Provider store={store}><App /></Provider>);
  expect((await screen.findByRole('heading', { name: 'Sign in' })).closest('[data-theme]'))
    .toHaveAttribute('data-theme', 'dark');
  fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
  expect(screen.getByRole('heading', { name: 'Sign in' }).closest('[data-theme]'))
    .toHaveAttribute('data-theme', 'light');
  firstVisit.unmount();

  render(<Provider store={store}><App /></Provider>);
  expect((await screen.findByRole('heading', { name: 'Sign in' })).closest('[data-theme]'))
    .toHaveAttribute('data-theme', 'light');
});

test('shows a rejected sign-in inside the form and links to password recovery', async () => {
  jest.spyOn(api, 'postRequest').mockResolvedValue({
    ok: false, status: 401, message: 'Please check your email or password',
  });

  render(
    <Provider store={store}>
      <App />
    </Provider>
  );

  fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'vendor@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'example-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Please check your email or password');
  expect(localStorage.getItem('token')).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: 'Forgot password?' }));
  expect(await screen.findByRole('heading', { name: 'Reset your password' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Back to sign in/ })).toHaveAttribute('href', APP_ROUTES.LOGIN);
});

test('returns an expired session to sign-in when opening a protected link', async () => {
  window.history.replaceState({}, '', APP_ROUTES.ADD_STOCK);
  localStorage.setItem('token', 'expired-session');
  jest.spyOn(api, 'getRequest').mockResolvedValue({ ok: false, status: 401, message: 'Unauthorized' });

  render(
    <Provider store={store}>
      <App />
    </Provider>
  );

  expect(await screen.findByRole('heading', { name: /Sign In/i })).toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});

test('lets a vendor find stock and send a request with a valid quantity', async () => {
  window.history.replaceState({}, '', APP_ROUTES.ROOT);
  jest.spyOn(api, 'getRequest').mockImplementation(async (endpoint) => {
    switch (endpoint) {
      case API_ENDPOINTS.CURRENT_USER:
        return {
          ok: true, status: 200, message: '',
          data: { _id: 'vendor', vendorRef: 'parent', firstName: 'Vendor', role: USER_ROLES.VENDOR },
        };
      case API_ENDPOINTS.GET_PARENT_STOCK:
        return {
          ok: true, status: 200, message: '',
          data: [{ _id: 'box', productName: 'Packing boxes', productPrice: '20', productQuantity: '5 boxes', availableQuantity: 5 }],
        };
      default:
        return { ok: true, status: 200, message: '', data: [] };
    }
  });
  const sendRequest = jest.spyOn(api, 'postRequest').mockResolvedValue({ ok: true, status: 200, message: '' });

  render(<Provider store={store}><App /></Provider>);

  const request = await screen.findByRole('button', { name: 'Request Packing boxes' }, { timeout: 5000 });
  expect(window.location.pathname).toBe(APP_ROUTES.REQUEST_STOCK);
  expect(screen.getByText('No requests yet')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
  fireEvent.click(request);

  const dialogElement = await screen.findByRole('dialog');
  expect(dialogElement).toHaveAttribute('data-theme', 'light');
  const dialog = within(dialogElement);
  const quantity = dialog.getByLabelText('Requested quantity');
  const submit = dialog.getByRole('button', { name: 'Send request' });
  fireEvent.change(quantity, { target: { value: '6' } });
  fireEvent.click(submit);
  expect(await dialog.findByRole('alert')).toHaveTextContent('Enter a quantity within the available stock.');
  expect(sendRequest).not.toHaveBeenCalled();

  fireEvent.change(quantity, { target: { value: '2' } });
  fireEvent.click(submit);
  expect(await screen.findByText('Stock request submitted')).toBeInTheDocument();
  expect(sendRequest).toHaveBeenCalledWith(API_ENDPOINTS.SEND_REQUEST_MAIL, { stockId: 'box', productQuantity: '2' });
});

test('switches the sign-up dialog and workspace to the same mode', async () => {
  window.history.replaceState({}, '', APP_ROUTES.REQUEST_STOCK);
  jest.spyOn(api, 'getRequest').mockImplementation(async (endpoint) => ({
    ok: true, status: 200, message: '',
    data: endpoint === API_ENDPOINTS.CURRENT_USER
      ? { _id: 'admin', vendorRef: 'admin', firstName: 'Admin', role: USER_ROLES.ADMIN_VENDOR }
      : [],
  }));

  render(<Provider store={store}><App /></Provider>);

  const createUser = await screen.findByRole('button', { name: 'Create user' }, { timeout: 5000 });
  fireEvent.click(createUser);
  const dialog = await screen.findByRole('dialog');
  expect(dialog).toHaveAttribute('data-theme', 'dark');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Switch to light mode' }));

  expect(dialog).toHaveAttribute('data-theme', 'light');
  expect(createUser.closest('[data-theme]')).toHaveAttribute('data-theme', 'light');
});

test('lets a super vendor combine account search and role filters', async () => {
  window.history.replaceState({}, '', APP_ROUTES.VENDOR_LIST);
  jest.spyOn(api, 'getRequest').mockImplementation(async (endpoint) => ({
    ok: true, status: 200, message: '',
    data: endpoint === API_ENDPOINTS.CURRENT_USER
      ? { _id: 'super', vendorRef: 'super', firstName: 'Owner', role: USER_ROLES.SUPER_VENDOR }
      : [
        { _id: 'vendor', firstName: 'Casey', lastName: 'Brooks', city: 'Surat', role: USER_ROLES.VENDOR },
        { _id: 'admin', firstName: 'Morgan', lastName: 'Brooks', city: 'Pune', role: USER_ROLES.ADMIN_VENDOR },
      ],
  }));

  render(<Provider store={store}><App /></Provider>);

  expect(await screen.findByRole('heading', { name: 'Casey Brooks' }, { timeout: 5000 })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Search accounts'), { target: { value: '  SURAT ' } });
  expect(screen.queryByRole('heading', { name: 'Morgan Brooks' })).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Filter by role'), { target: { value: USER_ROLES.ADMIN_VENDOR } });
  expect(screen.getByText('No matching accounts')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(screen.getByRole('heading', { name: 'Morgan Brooks' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Casey Brooks' })).toBeInTheDocument();
});
