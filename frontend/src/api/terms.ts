import { apiClient } from './client';
import { AcademicTerm, ApiResponse, LaravelPagination } from '../types';

export const termsApi = {
  async getAll(params?: { search?: string; status?: string; per_page?: number; page?: number }): Promise<LaravelPagination<AcademicTerm>> {
    const response = await apiClient.get<ApiResponse<LaravelPagination<AcademicTerm>>>('/academic-terms', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<AcademicTerm> {
    const response = await apiClient.get<ApiResponse<AcademicTerm>>(`/academic-terms/${id}`);
    return response.data.data;
  },

  async create(data: Partial<AcademicTerm>): Promise<AcademicTerm> {
    const response = await apiClient.post<ApiResponse<AcademicTerm>>('/academic-terms', data);
    return response.data.data;
  },

  async update(id: number | string, data: Partial<AcademicTerm>): Promise<AcademicTerm> {
    const response = await apiClient.put<ApiResponse<AcademicTerm>>(`/academic-terms/${id}`, data);
    return response.data.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/academic-terms/${id}`);
  },
};
