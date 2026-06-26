import { apiClient } from './apiClient';

export interface Task {
  id: number;
  project_id: number;
  project_name: string;
  title: string;
  description: string | null;
  assigned_to: number;
  assignee_name: string | null;
  priority: string;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'BLOCKED';
  estimated_hours: string;
  actual_hours: string;
  progress_percent: number;
  due_date: string | null;
}

export interface CreateTaskPayload {
  projectId: number;
  title: string;
  description?: string;
  assignedTo: number;
  priority?: string;
  estimatedHours?: number;
  dueDate?: string;
}

export const taskApi = {
  list: (params: { page?: number; limit?: number; projectId?: number; mine?: boolean; status?: string }) =>
    apiClient.get('/tasks', { params }).then((r) => r.data as { data: Task[]; meta: any }),

  getById: (id: number) => apiClient.get(`/tasks/${id}`).then((r) => r.data.data),

  create: (payload: CreateTaskPayload) => apiClient.post('/tasks', payload).then((r) => r.data.data),

  update: (id: number, payload: { status?: string; progressPercent?: number; actualHours?: number }) =>
    apiClient.put(`/tasks/${id}`, payload).then((r) => r.data.data),

  remove: (id: number) => apiClient.delete(`/tasks/${id}`).then((r) => r.data),
};
