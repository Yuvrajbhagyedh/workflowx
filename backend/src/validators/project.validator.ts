import { body, query } from 'express-validator';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES = ['PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

export const createProjectValidator = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('managerId').isInt().withMessage('managerId is required'),
  body('priority').optional().isIn(PRIORITIES),
  body('status').optional().isIn(STATUSES),
  body('budget').optional().isFloat({ min: 0 }),
  body('startDate').optional().isISO8601(),
  body('deadline').optional().isISO8601(),
  body('memberIds').optional().isArray(),
];

export const updateProjectValidator = [
  body('priority').optional().isIn(PRIORITIES),
  body('status').optional().isIn(STATUSES),
  body('budget').optional().isFloat({ min: 0 }),
  body('progressPercent').optional().isInt({ min: 0, max: 100 }),
];

export const listProjectsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(STATUSES),
];

export const addMembersValidator = [body('employeeIds').isArray().withMessage('employeeIds must be an array')];
