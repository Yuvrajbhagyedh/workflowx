export type ProjectPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ProjectStatus = 'PLANNED' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export interface CreateProjectInput {
  name: string;
  description?: string;
  clientName?: string;
  managerId: number;
  priority?: ProjectPriority;
  status?: ProjectStatus;
  budget?: number;
  startDate?: string;
  deadline?: string;
  memberIds?: number[];
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  clientName?: string;
  priority?: ProjectPriority;
  status?: ProjectStatus;
  budget?: number;
  startDate?: string;
  deadline?: string;
  progressPercent?: number;
}
