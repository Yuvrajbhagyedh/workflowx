import { Request, Response } from 'express';
import { employeeService } from '../services/employee.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const employeeController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const search = req.query.search as string | undefined;
    const departmentId = req.query.departmentId ? Number(req.query.departmentId) : undefined;
    const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

    const { employees, meta } = await employeeService.list({ page, limit, search, departmentId, isActive });
    sendSuccess(res, 200, 'Employees fetched', employees, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.getById(Number(req.params.id));
    sendSuccess(res, 200, 'Employee fetched', employee);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.create(req.body);
    sendSuccess(res, 201, 'Employee created', employee);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.update(Number(req.params.id), req.body);
    sendSuccess(res, 200, 'Employee updated', employee);
  }),

  setSkills: asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.setSkills(Number(req.params.id), req.body.skillIds);
    sendSuccess(res, 200, 'Skills updated', employee);
  }),

  updateSalary: asyncHandler(async (req: Request, res: Response) => {
    const salary = await employeeService.updateSalary(Number(req.params.id), req.body);
    sendSuccess(res, 200, 'Salary updated', salary);
  }),

  deactivate: asyncHandler(async (req: Request, res: Response) => {
    await employeeService.deactivate(Number(req.params.id));
    sendSuccess(res, 200, 'Employee deactivated');
  }),

  activate: asyncHandler(async (req: Request, res: Response) => {
    await employeeService.activate(Number(req.params.id));
    sendSuccess(res, 200, 'Employee activated');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await employeeService.remove(Number(req.params.id));
    sendSuccess(res, 200, 'Employee deleted');
  }),

  uploadPhoto: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) throw ApiError.badRequest('No file uploaded');
    const url = `/uploads/photos/${req.file.filename}`;
    const employee = await employeeService.setProfilePhoto(Number(req.params.id), url);
    sendSuccess(res, 200, 'Profile photo uploaded', employee);
  }),
};
