import { apiClient } from './client';
import { ApiResponse, CourseOffering, LaravelPagination, Student } from '../types';

export const offeringsApi = {
  async getAll(params?: { course_id?: number | string; academic_term_id?: number | string; per_page?: number; page?: number }): Promise<LaravelPagination<CourseOffering>> {
    const response = await apiClient.get<ApiResponse<LaravelPagination<CourseOffering>>>('/course-offerings', { params });
    return response.data.data;
  },

  async getById(id: number | string): Promise<CourseOffering> {
    const response = await apiClient.get<ApiResponse<CourseOffering>>(`/course-offerings/${id}`);
    return response.data.data;
  },

  async create(data: Partial<CourseOffering>): Promise<CourseOffering> {
    const response = await apiClient.post<ApiResponse<CourseOffering>>('/course-offerings', data);
    return response.data.data;
  },

  async update(id: number | string, data: Partial<CourseOffering>): Promise<CourseOffering> {
    const response = await apiClient.put<ApiResponse<CourseOffering>>(`/course-offerings/${id}`, data);
    return response.data.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/course-offerings/${id}`);
  },

  async getEnrolledStudents(offeringId: number | string): Promise<Student[]> {
    const response = await apiClient.get<ApiResponse<Student[]>>(`/course-offerings/${offeringId}/students`);
    return response.data.data;
  },
};
