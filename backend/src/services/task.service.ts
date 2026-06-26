import { taskRepository } from '../repositories/task.repository';
import { projectRepository } from '../repositories/project.repository';
import { ApiError } from '../utils/ApiError';
import { CreateTaskInput, UpdateTaskInput } from '../types/task.types';

export const taskService = {
  async list(params: { page: number; limit: number; projectId?: number; assignedTo?: number; status?: string }) {
    const { rows, total } = await taskRepository.findAndCount(params);
    return {
      tasks: rows,
      meta: { page: params.page, limit: params.limit, total, totalPages: Math.ceil(total / params.limit) || 1 },
    };
  },

  async getById(id: number) {
    const task = await taskRepository.findById(id);
    if (!task) throw ApiError.notFound('Task not found');
    const history = await taskRepository.getHistory(id);
    return { ...task, history };
  },

  async create(input: CreateTaskInput, assignedBy: number) {
    const project = await projectRepository.findById(input.projectId);
    if (!project) throw ApiError.notFound('Project not found');

    const isMember = await projectRepository.isMember(input.projectId, input.assignedTo);
    if (!isMember) {
      throw ApiError.badRequest('Assignee must be a member of the project. Add them to the project first.');
    }

    const taskId = await taskRepository.create({ ...input, assignedBy });
    return this.getById(taskId);
  },

  async update(id: number, input: UpdateTaskInput, changedBy: number) {
    const existing = await taskRepository.findById(id);
    if (!existing) throw ApiError.notFound('Task not found');

    await taskRepository.update(id, input);

    if (input.status && input.status !== existing.status) {
      await taskRepository.logHistory(id, changedBy, 'status', existing.status, input.status);
    }
    if (input.progressPercent !== undefined && input.progressPercent !== existing.progress_percent) {
      await taskRepository.logHistory(
        id,
        changedBy,
        'progress_percent',
        String(existing.progress_percent),
        String(input.progressPercent)
      );
    }

    await projectRepository.recalculateProgress(existing.project_id);
    return this.getById(id);
  },

  async remove(id: number) {
    const existing = await taskRepository.findById(id);
    if (!existing) throw ApiError.notFound('Task not found');
    await taskRepository.remove(id);
    await projectRepository.recalculateProgress(existing.project_id);
  },
};
