import { withTransaction } from '../config/db';
import { projectRepository } from '../repositories/project.repository';
import { employeeRepository } from '../repositories/employee.repository';
import { ApiError } from '../utils/ApiError';
import { CreateProjectInput, UpdateProjectInput } from '../types/project.types';

export const projectService = {
  async list(params: { page: number; limit: number; status?: string; managerId?: number; memberId?: number }) {
    const { rows, total } = await projectRepository.findAndCount(params);
    return {
      projects: rows,
      meta: { page: params.page, limit: params.limit, total, totalPages: Math.ceil(total / params.limit) || 1 },
    };
  },

  async getById(id: number) {
    const project = await projectRepository.findById(id);
    if (!project) throw ApiError.notFound('Project not found');
    const members = await projectRepository.getMembers(id);
    return { ...project, members };
  },

  async create(input: CreateProjectInput) {
    const manager = await employeeRepository.findById(input.managerId);
    if (!manager) throw ApiError.badRequest('Manager not found');

    const projectId = await withTransaction(async (conn) => {
      const id = await projectRepository.create(conn, input);
      if (input.memberIds?.length) {
        await projectRepository.addMembers(conn, id, input.memberIds);
      }
      return id;
    });

    return this.getById(projectId);
  },

  async update(id: number, input: UpdateProjectInput) {
    const existing = await projectRepository.findById(id);
    if (!existing) throw ApiError.notFound('Project not found');
    await projectRepository.update(id, input);
    return this.getById(id);
  },

  async remove(id: number) {
    const existing = await projectRepository.findById(id);
    if (!existing) throw ApiError.notFound('Project not found');
    await projectRepository.remove(id);
  },

  async addMembers(id: number, employeeIds: number[]) {
    const existing = await projectRepository.findById(id);
    if (!existing) throw ApiError.notFound('Project not found');
    await withTransaction((conn) => projectRepository.addMembers(conn, id, employeeIds));
    return this.getById(id);
  },

  async removeMember(id: number, employeeId: number) {
    const existing = await projectRepository.findById(id);
    if (!existing) throw ApiError.notFound('Project not found');
    await projectRepository.removeMember(id, employeeId);
    return this.getById(id);
  },
};
