import axios, { AxiosRequestConfig } from 'axios';
import type { ApiResponse } from '../Types/Types';

const apiBaseUrl = process.env.REACT_APP_API || process.env.REACT_APP_API_URL || 'http://localhost:3005';

export const apiClient = axios.create({ baseURL: apiBaseUrl, timeout: 20_000 });

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

type ApiResult<T> = ApiResponse<T> & { status: number; ok: boolean; message: string };

const request = async <T>(config: AxiosRequestConfig): Promise<ApiResult<T>> => {
    const { data, status } = await apiClient.request<ApiResponse<T>>({
        ...config,
        validateStatus: () => true,
    });
    const message = data?.message ?? data?.Message ?? '';
    return {
        message,
        Message: message,
        data: data?.data,
        status,
        ok: status >= 200 && status < 300,
    };
};

export const postRequest = <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'post', url, data });

export const getRequest = <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'get', url });

export const putRequest = <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'put', url, data });

export const patchRequest = <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'patch', url, data });

export const deleteRequest = <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'delete', url, data });

export default apiClient;
