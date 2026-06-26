import { apiClient } from './apiClient';

export interface Project {
  id: number;
  name: string;
  description: string | null;
  client_name: string | null;
  manager_id: number;
  manager_name: string | null;
  priority: string;
  status: string;
  budget: string;
  progress_percent: number;
  deadline: string | null;
}

export interface ProjectMember {
  employee_id: number;
  full_name: string;
  designation: string | null;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  clientName?: string;
  managerId: number;
  priority?: string;
  budget?: number;
  deadline?: string;
  memberIds?: number[];
}

export const projectApi = {
  list: (params: { page: number; limit: number; status?: string }) =>
    apiClient.get('/projects', { params }).then((r) => r.data as { data: Project[]; meta: any }),

  getById: (id: number) => apiClient.get(`/projects/${id}`).then((r) => r.data.data),

  create: (payload: CreateProjectPayload) => apiClient.post('/projects', payload).then((r) => r.data.data),

  update: (id: number, payload: Partial<CreateProjectPayload> & { status?: string; progressPercent?: number }) =>
    apiClient.put(`/projects/${id}`, payload).then((r) => r.data.data),

  addMembers: (id: number, employeeIds: number[]) =>
    apiClient.post(`/projects/${id}/members`, { employeeIds }).then((r) => r.data.data),

  remove: (id: number) => apiClient.delete(`/projects/${id}`).then((r) => r.data),
};
