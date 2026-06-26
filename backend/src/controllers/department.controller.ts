import { Request, Response } from 'express';
import { departmentService } from '../services/department.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/ApiResponse';

export const departmentController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const departments = await departmentService.list();
    sendSuccess(res, 200, 'Departments fetched', departments);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const department = await departmentService.getById(Number(req.params.id));
    sendSuccess(res, 200, 'Department fetched', department);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const id = await departmentService.create(req.body);
    sendSuccess(res, 201, 'Department created', { id });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const department = await departmentService.update(Number(req.params.id), req.body);
    sendSuccess(res, 200, 'Department updated', department);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await departmentService.remove(Number(req.params.id));
    sendSuccess(res, 200, 'Department deleted');
  }),
};
