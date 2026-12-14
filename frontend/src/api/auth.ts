import { apiClient } from './client';
import { ApiResponse, User } from '../types';

export interface LoginResponseData {
  user: User;
  token: string;
  token_type: string;
}

export const authApi = {
  async login(credentials: { email: string; password: string }): Promise<LoginResponseData> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>('/auth/login', credentials);
    return response.data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post<ApiResponse<null>>('/auth/logout');
    } catch {
      // Continue client cleanup even if token was expired
    }
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me');
    return response.data.data;
  },
};
