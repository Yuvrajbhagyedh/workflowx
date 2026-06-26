import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtAccessPayload, JwtRefreshPayload } from '../types/auth.types';

export function signAccessToken(payload: JwtAccessPayload): string {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  } as SignOptions);
}

export function signRefreshToken(payload: JwtRefreshPayload, rememberMe: boolean): string {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: rememberMe ? env.jwt.rememberRefreshExpiresIn : env.jwt.refreshExpiresIn,
  } as SignOptions);
}

export function verifyAccessToken(token: string): JwtAccessPayload {
  return jwt.verify(token, env.jwt.accessSecret) as JwtAccessPayload;
}

export function verifyRefreshToken(token: string): JwtRefreshPayload {
  return jwt.verify(token, env.jwt.refreshSecret) as JwtRefreshPayload;
}
