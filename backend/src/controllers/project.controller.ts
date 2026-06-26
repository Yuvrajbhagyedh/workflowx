import { Request, Response } from 'express';
import { projectService } from '../services/project.service';
import { employeeRepository } from '../repositories/employee.repository';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

async function currentEmployeeId(req: Request): Promise<number> {
  const employee = await employeeRepository.findByUserId(req.user!.userId);
  if (!employee) throw ApiError.badRequest('No employee profile linked to this account');
  return employee.id;
}

export const projectController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const status = req.query.status as string | undefined;

    let memberId: number | undefined;
    if (req.user!.role === 'EMPLOYEE') {
      memberId = await currentEmployeeId(req);
    }

    const { projects, meta } = await projectService.list({ page, limit, status, memberId });
    sendSuccess(res, 200, 'Projects fetched', projects, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.getById(Number(req.params.id));
    sendSuccess(res, 200, 'Project fetched', project);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.create(req.body);
    sendSuccess(res, 201, 'Project created', project);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.update(Number(req.params.id), req.body);
    sendSuccess(res, 200, 'Project updated', project);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await projectService.remove(Number(req.params.id));
    sendSuccess(res, 200, 'Project deleted');
  }),

  addMembers: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.addMembers(Number(req.params.id), req.body.employeeIds);
    sendSuccess(res, 200, 'Members added', project);
  }),

  removeMember: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.removeMember(Number(req.params.id), Number(req.params.employeeId));
    sendSuccess(res, 200, 'Member removed', project);
  }),
};
