import { Request, Response } from 'express';
import { skillRepository } from '../repositories/skill.repository';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/ApiResponse';

export const skillController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const skills = await skillRepository.findAll();
    sendSuccess(res, 200, 'Skills fetched', skills);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const id = await skillRepository.create(req.body.name);
    sendSuccess(res, 201, 'Skill created', { id });
  }),
};
