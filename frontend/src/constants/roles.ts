export const USER_ROLES = {
    VENDOR: 'vendor',
    ADMIN_VENDOR: 'adminVendor',
    SUPER_VENDOR: 'superVendor',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

const roleLabels = new Map<string, string>([
    [USER_ROLES.VENDOR, 'Vendor'],
    [USER_ROLES.ADMIN_VENDOR, 'Admin vendor'],
    [USER_ROLES.SUPER_VENDOR, 'Super vendor'],
]);

export const getUserRoleLabel = (role = '') => roleLabels.get(role) ?? (role || 'Account');
