import { User } from '../../Models/user.model';
import { checkUserExistService } from '../../services/user.service';

jest.mock('../../Models/user.model');

const manager = { email: 'admin@example.com', role: 'adminVendor' };

beforeEach(() => {
    jest.resetAllMocks();
});

test('reports whether a checked email belongs to an existing account', async () => {
    (User.findOne as jest.Mock).mockResolvedValueOnce(manager).mockResolvedValue({ email: 'vendor@example.com' });
    const result = await checkUserExistService(manager.email, 'vendor@example.com');
    expect(result).toEqual({ status: 200, message: 'User Already Exist' });
});

test('reports a new email to authorized managers', async () => {
    (User.findOne as jest.Mock).mockResolvedValueOnce(manager).mockResolvedValue(null);
    const result = await checkUserExistService(manager.email, 'new-vendor@example.com');
    expect(result).toEqual({ status: 200, message: 'New User' });
});

test('validates the email before querying for the target account', async () => {
    (User.findOne as jest.Mock).mockResolvedValue(manager);
    const result = await checkUserExistService(manager.email, 'invalid-email');
    expect(result.status).toBe(400);
    expect(User.findOne).toHaveBeenCalledTimes(1);
});

test('ordinary vendors cannot check whether another account exists', async () => {
    (User.findOne as jest.Mock).mockResolvedValue({ ...manager, role: 'vendor' });
    const result = await checkUserExistService(manager.email, 'vendor@example.com');
    expect(result.status).toBe(403);
    expect(User.findOne).toHaveBeenCalledTimes(1);
});
