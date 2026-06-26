import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { RoleName } from '../types/auth.types';

export function authorize(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw ApiError.unauthorized();
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw ApiError.forbidden(`Role '${req.user.role}' is not permitted to perform this action`);
    }
    next();
  };
}
