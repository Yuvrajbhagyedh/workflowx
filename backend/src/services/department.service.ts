import { departmentRepository } from '../repositories/department.repository';
import { ApiError } from '../utils/ApiError';

export const departmentService = {
  list: () => departmentRepository.findAll(),

  async getById(id: number) {
    const dept = await departmentRepository.findById(id);
    if (!dept) throw ApiError.notFound('Department not found');
    return dept;
  },

  create: (params: { name: string; description?: string }) => departmentRepository.create(params),

  async update(id: number, params: { name?: string; description?: string; headEmployeeId?: number }) {
    const existing = await departmentRepository.findById(id);
    if (!existing) throw ApiError.notFound('Department not found');
    await departmentRepository.update(id, params);
    return departmentRepository.findById(id);
  },

  async remove(id: number) {
    const existing = await departmentRepository.findById(id);
    if (!existing) throw ApiError.notFound('Department not found');
    await departmentRepository.remove(id);
  },
};
