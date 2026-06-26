import { body, param, query } from 'express-validator';

export const createEmployeeValidator = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('role').isIn(['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
  body('phone').optional().isString(),
  body('departmentId').optional().isInt(),
  body('managerId').optional().isInt(),
  body('designation').optional().isString(),
  body('joiningDate').optional().isISO8601(),
  body('experienceYears').optional().isFloat({ min: 0 }),
  body('skillIds').optional().isArray(),
  body('basicSalary').optional().isFloat({ min: 0 }),
];

export const updateEmployeeValidator = [
  param('id').isInt(),
  body('phone').optional().isString(),
  body('departmentId').optional({ nullable: true }).isInt(),
  body('managerId').optional({ nullable: true }).isInt(),
  body('designation').optional().isString(),
  body('joiningDate').optional().isISO8601(),
  body('experienceYears').optional().isFloat({ min: 0 }),
];

export const listEmployeesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('departmentId').optional().isInt(),
];

export const setSkillsValidator = [
  param('id').isInt(),
  body('skillIds').isArray().withMessage('skillIds must be an array'),
];

export const updateSalaryValidator = [
  param('id').isInt(),
  body('basicSalary').isFloat({ min: 0 }),
  body('allowances').optional().isFloat({ min: 0 }),
  body('deductions').optional().isFloat({ min: 0 }),
];
