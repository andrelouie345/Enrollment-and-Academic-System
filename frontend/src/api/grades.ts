import { apiClient } from './client';
import { ApiResponse, Grade, LaravelPagination } from '../types';

export const gradesApi = {
  async getAll(params?: { student_id?: number | string; per_page?: number; page?: number }): Promise<LaravelPagination<Grade>> {
    const response = await apiClient.get<ApiResponse<LaravelPagination<Grade>>>('/grades', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<Grade> {
    const response = await apiClient.get<ApiResponse<Grade>>(`/grades/${id}`);
    return response.data.data;
  },

  async create(data: { enrollment_id: number | string; midterm_grade?: number | string | null; final_grade?: number | string | null; remarks?: string | null }): Promise<Grade> {
    const response = await apiClient.post<ApiResponse<Grade>>('/grades', data);
    return response.data.data;
  },

  async update(id: number | string, data: { midterm_grade?: number | string | null; final_grade?: number | string | null; remarks?: string | null }): Promise<Grade> {
    const response = await apiClient.put<ApiResponse<Grade>>(`/grades/${id}`, data);
    return response.data.data;
  },

  async getByStudent(studentId: number | string): Promise<Grade[]> {
    const response = await apiClient.get<ApiResponse<Grade[]>>(`/students/${studentId}/grades`);
    return response.data.data;
  },
};
