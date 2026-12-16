export const API_ENDPOINTS = {
    // Auth & User
    CHECK_USER_EXIST: 'auth/users/check-email',
    LOGIN: 'auth/session',
    LOGOUT: 'auth/logout',
    CURRENT_USER: 'auth/me',
    GENERATE_FORGOT_PASSWORD_OTP: 'auth/password-resets',
    CHECK_FORGOT_PASSWORD_OTP: 'auth/password-resets/verify',
    UPDATE_PASSWORD: 'auth/password-resets/complete',
    REGISTER_USER_OTP: 'auth/users/invitations',
    CHECK_REGISTER_OTP: 'auth/users',
    USER: (userId: string) => `auth/users/${encodeURIComponent(userId)}`,

    // Vendor
    GET_VENDOR_LIST: 'inventory/vendors',
    VENDOR_ALL_REQUESTS: 'inventory/requests',
    SEND_REQUEST_MAIL: 'inventory/requests',

    // Stock
    GET_STOCK_DATA: 'stock/items',
    ADD_STOCK: 'stock/items',
    STOCK_ITEM: (stockId: string) => `stock/items/${encodeURIComponent(stockId)}`,
    GET_PARENT_STOCK: 'stock/parent-items',
    GET_PENDING_STOCK_REQUESTS: 'stock/requests/pending',
    GET_RESPONDED_STOCK_REQUESTS: 'stock/requests/responded',
    STOCK_REQUEST: (requestId: string) => `stock/requests/${encodeURIComponent(requestId)}`,
} as const;
