import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('sims_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 & normalize errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<any>>) => {
    if (error.response?.status === 401) {
      // Clear token if unauthorized and not already on /login
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('sims_auth_token');
        localStorage.removeItem('sims_user');
        window.dispatchEvent(new CustomEvent('sims_auth_unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error: unknown, fallback: string = 'An unexpected error occurred.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiResponse<any> | undefined;
    if (data?.message) return data.message;
    if (error.message === 'Network Error') {
      return 'Cannot connect to backend server. Please verify tphpe API is running at ' + API_BASE_URL;
    }
    if (error.response?.status === 403) return 'You are not authorized to perform this action.';
    if (error.response?.status === 404) return 'Requested resource was not found.';
    if (error.response?.status === 409) return data?.message || 'A data conflict occurred (e.g. duplicate record).';
  }
  return fallback;
}

export function getValidationErrors(error: unknown): Record<string, string[]> | null {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiResponse<any> | undefined;
    if (data?.errors) return data.errors;
  }
  return null;
}
