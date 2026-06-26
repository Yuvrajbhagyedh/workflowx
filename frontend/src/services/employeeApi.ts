import { apiClient } from './apiClient';
import { RoleName } from '@/types/auth.types';

export interface Department {
  id: number;
  name: string;
  description: string | null;
}

export interface Skill {
  id: number;
  name: string;
}

export interface Employee {
  id: number;
  employee_code: string;
  email: string;
  full_name: string;
  role: RoleName;
  phone: string | null;
  department_id: number | null;
  department_name: string | null;
  manager_id: number | null;
  manager_name: string | null;
  designation: string | null;
  joining_date: string | null;
  experience_years: number;
  is_active: 0 | 1;
}

export interface CreateEmployeePayload {
  email: string;
  fullName: string;
  role: RoleName;
  phone?: string;
  departmentId?: number;
  managerId?: number;
  designation?: string;
  joiningDate?: string;
  experienceYears?: number;
  skillIds?: number[];
}

export interface PagedResponse<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export const employeeApi = {
  list: (params: { page: number; limit: number; search?: string; departmentId?: number }) =>
    apiClient
      .get<PagedResponse<Employee>>('/employees', { params })
      .then((r) => r.data),

  getById: (id: number) => apiClient.get(`/employees/${id}`).then((r) => r.data.data),

  create: (payload: CreateEmployeePayload) =>
    apiClient.post('/employees', payload).then((r) => r.data.data),

  update: (id: number, payload: Partial<CreateEmployeePayload>) =>
    apiClient.put(`/employees/${id}`, payload).then((r) => r.data.data),

  deactivate: (id: number) => apiClient.patch(`/employees/${id}/deactivate`).then((r) => r.data),
  activate: (id: number) => apiClient.patch(`/employees/${id}/activate`).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/employees/${id}`).then((r) => r.data),
};

export const departmentApi = {
  list: () => apiClient.get<{ data: Department[] }>('/departments').then((r) => r.data.data),
  create: (payload: { name: string; description?: string }) =>
    apiClient.post('/departments', payload).then((r) => r.data),
};

export const skillApi = {
  list: () => apiClient.get<{ data: Skill[] }>('/skills').then((r) => r.data.data),
};
