import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate';
import { authRateLimiter } from '../middlewares/rateLimiter';
import {
  forgotPasswordValidator,
  loginValidator,
  refreshTokenValidator,
  registerValidator,
  resetPasswordValidator,
} from '../validators/auth.validator';

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 */
router.post('/register', authRateLimiter, registerValidator, validate, authController.register);

/**
 * @openapi
 * /auth/verify-email:
 *   post:
 *     tags: [Auth]
 *     summary: Verify email with token
 */
router.post('/verify-email', authController.verifyEmail);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive access + refresh tokens
 */
router.post('/login', authRateLimiter, loginValidator, validate, authController.login);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Exchange refresh token for a new access token
 */
router.post('/refresh', refreshTokenValidator, validate, authController.refresh);

router.post('/logout', refreshTokenValidator, validate, authController.logout);

router.post(
  '/forgot-password',
  authRateLimiter,
  forgotPasswordValidator,
  validate,
  authController.forgotPassword
);

router.post('/reset-password', resetPasswordValidator, validate, authController.resetPassword);

export default router;
