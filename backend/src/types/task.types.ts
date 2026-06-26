export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'BLOCKED';

export interface CreateTaskInput {
  projectId: number;
  title: string;
  description?: string;
  assignedTo: number;
  priority?: TaskPriority;
  estimatedHours?: number;
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  progressPercent?: number;
  actualHours?: number;
  dueDate?: string;
}
