export type UserServiceType<T> = {
    status: number
    message: string
    data?: T
};

export type UserCredentialsType = {
    email: string
    password: string
};

export const USER_ROLES = ['vendor', 'adminVendor', 'superVendor'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const canManageVendors = (role: UserRole): boolean =>
    role === 'adminVendor' || role === 'superVendor';

export const canAssignRole = (actorRole: UserRole, targetRole: UserRole): boolean =>
    canManageVendors(actorRole) && USER_ROLES.includes(targetRole) &&
    USER_ROLES.indexOf(targetRole) <= USER_ROLES.indexOf(actorRole);

export type OtpType = {
    email: string
    otp: string
};

export type UserDataType = {
    email: string
    firstName: string
    lastName: string
    country: string
    role: UserRole
    city: string
};

export type UserRegisterOtpType = UserDataType & {
    otp: string
    password: string
    userEmail: string
}
