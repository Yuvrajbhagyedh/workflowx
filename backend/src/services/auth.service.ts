import { v4 as uuid } from 'uuid';
import ms from 'ms';
import { userRepository } from '../repositories/user.repository';
import { sessionRepository } from '../repositories/session.repository';
import { comparePassword, generateRandomToken, hashPassword, hashToken } from '../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { sendMail, resetPasswordEmailTemplate, verificationEmailTemplate } from '../utils/mailer';
import { env } from '../config/env';
import { RoleName } from '../types/auth.types';

const REFRESH_TTL_MS = ms('7d');
const REMEMBER_TTL_MS = ms('30d');

export const authService = {
  async register(params: { email: string; password: string; fullName: string; role: RoleName }) {
    const existing = await userRepository.findByEmail(params.email);
    if (existing) throw ApiError.conflict('Email already registered');

    const passwordHash = await hashPassword(params.password);
    const verificationToken = generateRandomToken();
    const userId = await userRepository.create({
      email: params.email,
      passwordHash,
      fullName: params.fullName,
      role: params.role,
      verificationTokenHash: hashToken(verificationToken),
    });

    const link = `${env.clientUrl}/verify-email?token=${verificationToken}`;
    await sendMail(params.email, 'Verify your WorkFlowX account', verificationEmailTemplate(params.fullName, link));

    return { userId };
  },

  async verifyEmail(token: string) {
    const user = await userRepository.findByVerificationTokenHash(hashToken(token));
    if (!user) throw ApiError.badRequest('Invalid or expired verification token');
    await userRepository.markEmailVerified(user.id);
  },

  async login(params: { email: string; password: string; rememberMe: boolean; userAgent?: string; ip?: string }) {
    const user = await userRepository.findByEmail(params.email);
    if (!user || !(await comparePassword(params.password, user.password_hash))) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    if (!user.is_active) throw ApiError.forbidden('Your account has been deactivated');

    const sessionId = uuid();
    const refreshToken = signRefreshToken({ userId: user.id, sessionId }, params.rememberMe);
    const ttl = params.rememberMe ? REMEMBER_TTL_MS : REFRESH_TTL_MS;

    await sessionRepository.create({
      id: sessionId,
      userId: user.id,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + ttl),
      userAgent: params.userAgent,
      ip: params.ip,
    });

    const accessToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        isEmailVerified: !!user.is_email_verified,
      },
    };
  },

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw ApiError.unauthorized('Refresh token invalid or expired');
    }

    const session = await sessionRepository.findById(payload.sessionId);
    if (!session || session.revoked || hashToken(refreshToken) !== session.refresh_token_hash) {
      throw ApiError.unauthorized('Session not recognized, please log in again');
    }

    const user = await userRepository.findById(payload.userId);
    if (!user || !user.is_active) throw ApiError.unauthorized('Account unavailable');

    const accessToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });
    return { accessToken };
  },

  async logout(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      await sessionRepository.revoke(payload.sessionId);
    } catch {
      // token already invalid - nothing to revoke
    }
  },

  async forgotPassword(email: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) return; // do not reveal whether the email exists

    const resetToken = generateRandomToken();
    await userRepository.setResetToken(user.id, hashToken(resetToken), new Date(Date.now() + ms('1h')));

    const link = `${env.clientUrl}/reset-password?token=${resetToken}`;
    await sendMail(user.email, 'Reset your WorkFlowX password', resetPasswordEmailTemplate(user.full_name, link));
  },

  async resetPassword(token: string, newPassword: string) {
    const user = await userRepository.findByResetTokenHash(hashToken(token));
    if (!user) throw ApiError.badRequest('Invalid or expired reset token');

    const passwordHash = await hashPassword(newPassword);
    await userRepository.updatePassword(user.id, passwordHash);
    await sessionRepository.revokeAllForUser(user.id);
  },
};
