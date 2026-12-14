import { apiClient } from './client';
import { ApiResponse, LaravelPagination, Program } from '../types';

export const programsApi = {
  async getAll(params?: { search?: string; status?: string; per_page?: number; page?: number }): Promise<LaravelPagination<Program>> {
    const response = await apiClient.get<ApiResponse<LaravelPagination<Program>>>('/programs', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<Program> {
    const response = await apiClient.get<ApiResponse<Program>>(`/programs/${id}`);
    return response.data.data;
  },

  async create(data: Partial<Program>): Promise<Program> {
    const response = await apiClient.post<ApiResponse<Program>>('/programs', data);
    return response.data.data;
  },

  async update(id: number | string, data: Partial<Program>): Promise<Program> {
    const response = await apiClient.put<ApiResponse<Program>>(`/programs/${id}`, data);
    return response.data.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/programs/${id}`);
  },
};
