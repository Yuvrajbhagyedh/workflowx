import { Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { employeeRepository } from '../repositories/employee.repository';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

async function currentEmployeeId(req: Request): Promise<number> {
  const employee = await employeeRepository.findByUserId(req.user!.userId);
  if (!employee) throw ApiError.badRequest('No employee profile linked to this account');
  return employee.id;
}

export const taskController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const projectId = req.query.projectId ? Number(req.query.projectId) : undefined;
    const status = req.query.status as string | undefined;

    let assignedTo: number | undefined;
    if (req.user!.role === 'EMPLOYEE' || req.query.mine === 'true') {
      assignedTo = await currentEmployeeId(req);
    }

    const { tasks, meta } = await taskService.list({ page, limit, projectId, assignedTo, status });
    sendSuccess(res, 200, 'Tasks fetched', tasks, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const task = await taskService.getById(Number(req.params.id));
    sendSuccess(res, 200, 'Task fetched', task);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const assignedBy = await currentEmployeeId(req);
    const task = await taskService.create(req.body, assignedBy);
    sendSuccess(res, 201, 'Task created', task);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const changedBy = await currentEmployeeId(req);
    let payload = req.body;

    if (req.user!.role === 'EMPLOYEE') {
      const task = await taskService.getById(Number(req.params.id));
      if (task.assigned_to !== changedBy) {
        throw ApiError.forbidden('You can only update tasks assigned to you');
      }
      // Employees may only move their own progress/status/hours, not reassign or rewrite the task.
      const { status, progressPercent, actualHours } = req.body;
      payload = { status, progressPercent, actualHours };
    }

    const task = await taskService.update(Number(req.params.id), payload, changedBy);
    sendSuccess(res, 200, 'Task updated', task);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await taskService.remove(Number(req.params.id));
    sendSuccess(res, 200, 'Task deleted');
  }),
};
