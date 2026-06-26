import { body, query } from 'express-validator';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'BLOCKED'];

export const createTaskValidator = [
  body('projectId').isInt().withMessage('projectId is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('assignedTo').isInt().withMessage('assignedTo is required'),
  body('priority').optional().isIn(PRIORITIES),
  body('estimatedHours').optional().isFloat({ min: 0 }),
  body('dueDate').optional().isISO8601(),
];

export const updateTaskValidator = [
  body('priority').optional().isIn(PRIORITIES),
  body('status').optional().isIn(STATUSES),
  body('progressPercent').optional().isInt({ min: 0, max: 100 }),
  body('actualHours').optional().isFloat({ min: 0 }),
];

export const listTasksValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(STATUSES),
];
