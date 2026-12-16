// Common API response type for consistent handling of backend responses
export interface ApiResponse<T = unknown> {
    message?: string;
    Message?: string;
    data?: T;
    status?: number;
    error?: unknown;
}

// Interface for login user data
export interface LogInUserData {
    city?: string;
    country?: string;
    createdAt?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
    updatedAt?: string;
    __v?: number;
    _id?: string;
    vendorRef?: string;
}

export interface VendorRegistration {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
    country: string;
    city: string;
}

// Interface for addStockData
export interface UserStock {
    productName: string;
    productQuantity: string;
    productPrice: string;
}

// Interface for editStock data
export interface EditStockData {
    _id: string;
    productName: string;
    productQuantity: string;
    productPrice: string;
    availableQuantity?: number;
}

// Interface for update stock request
export interface StockRequest {
    productName: string;
    productPrice: string;
    productQuantity: string;
    status: string;
    _id: string;
    requester?: { firstName: string; lastName: string } | null;
}

export type VendorData = LogInUserData & { _id: string };
