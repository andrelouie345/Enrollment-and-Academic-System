import { apiClient } from './client';
import { ApiResponse, Course, LaravelPagination } from '../types';

export const coursesApi = {
  async getAll(params?: { search?: string; status?: string; per_page?: number; page?: number }): Promise<LaravelPagination<Course>> {
    const response = await apiClient.get<ApiResponse<LaravelPagination<Course>>>('/courses', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<Course> {
    const response = await apiClient.get<ApiResponse<Course>>(`/courses/${id}`);
    return response.data.data;
  },

  async create(data: Partial<Course>): Promise<Course> {
    const response = await apiClient.post<ApiResponse<Course>>('/courses', data);
    return response.data.data;
  },

  async update(id: number | string, data: Partial<Course>): Promise<Course> {
    const response = await apiClient.put<ApiResponse<Course>>(`/courses/${id}`, data);
    return response.data.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/courses/${id}`);
  },
};
