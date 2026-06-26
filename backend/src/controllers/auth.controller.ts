import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/ApiResponse';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    // Public sign-up can only ever create EMPLOYEE accounts.
    // ADMIN/HR/MANAGER roles must be granted later by an existing Admin/HR (Employee Management module).
    const { email, password, fullName } = req.body;
    const result = await authService.register({ email, password, fullName, role: 'EMPLOYEE' });
    sendSuccess(res, 201, 'Registration successful. Please verify your email.', result);
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    await authService.verifyEmail(req.body.token ?? (req.query.token as string));
    sendSuccess(res, 200, 'Email verified successfully');
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password, rememberMe } = req.body;
    const result = await authService.login({
      email,
      password,
      rememberMe: !!rememberMe,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
    sendSuccess(res, 200, 'Login successful', result);
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.refresh(req.body.refreshToken);
    sendSuccess(res, 200, 'Token refreshed', result);
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    await authService.logout(req.body.refreshToken);
    sendSuccess(res, 200, 'Logged out successfully');
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.forgotPassword(req.body.email);
    sendSuccess(res, 200, 'If the email exists, a reset link has been sent');
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.resetPassword(req.body.token, req.body.password);
    sendSuccess(res, 200, 'Password reset successfully');
  }),
};
