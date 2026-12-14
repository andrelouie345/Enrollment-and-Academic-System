import { apiClient } from './client';
import { ApiResponse, Enrollment, LaravelPagination } from '../types';

export const enrollmentsApi = {
  async getAll(params?: { student_id?: number | string; course_offering_id?: number | string; per_page?: number; page?: number }): Promise<LaravelPagination<Enrollment>> {
    const response = await apiClient.get<ApiResponse<LaravelPagination<Enrollment>>>('/enrollments', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<Enrollment> {
    const response = await apiClient.get<ApiResponse<Enrollment>>(`/enrollments/${id}`);
    return response.data.data;
  },

  async create(data: { student_id: number | string; course_offering_id: number | string; enrollment_date: string; status: string }): Promise<Enrollment> {
    const response = await apiClient.post<ApiResponse<Enrollment>>('/enrollments', data);
    return response.data.data;
  },

  async update(id: number | string, data: Partial<Enrollment>): Promise<Enrollment> {
    const response = await apiClient.put<ApiResponse<Enrollment>>(`/enrollments/${id}`, data);
    return response.data.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/enrollments/${id}`);
  },

  async getByStudent(studentId: number | string): Promise<Enrollment[]> {
    const response = await apiClient.get<ApiResponse<Enrollment[]>>(`/students/${studentId}/enrollments`);
    return response.data.data;
  },
};
