import { apiClient } from './client';
import { AcademicRecordData, ApiResponse, PaginatedData, Student } from '../types';

export interface StudentQueryParams {
  search?: string;
  program_id?: number | string;
  year_level?: string;
  status?: string;
  sort?: string;
  direction?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export const studentsApi = {
  async getAll(params?: StudentQueryParams): Promise<PaginatedData<Student>> {
    const response = await apiClient.get<ApiResponse<PaginatedData<Student>>>('/students', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<Student> {
    const response = await apiClient.get<ApiResponse<Student>>(`/students/${id}`);
    return response.data.data;
  },

  async create(data: Partial<Student>): Promise<Student> {
    const response = await apiClient.post<ApiResponse<Student>>('/students', data);
    return response.data.data;
  },

  async update(id: number | string, data: Partial<Student>): Promise<Student> {
    const response = await apiClient.put<ApiResponse<Student>>(`/students/${id}`, data);
    return response.data.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/students/${id}`);
  },

  async getAcademicRecord(studentId: number | string): Promise<AcademicRecordData> {
    const response = await apiClient.get<ApiResponse<AcademicRecordData>>(`/students/${studentId}/academic-record`);
    return response.data.data;
  },
};
