import { apiClient } from './apiClient';
import { RoleName } from '@/types/auth.types';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: RoleName;
  isEmailVerified: boolean;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<{ data: LoginResponse }>('/auth/login', payload).then((r) => r.data.data),

  register: (payload: { email: string; password: string; fullName: string }) =>
    apiClient.post('/auth/register', payload).then((r) => r.data),

  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }).then((r) => r.data),

  resetPassword: (token: string, password: string) =>
    apiClient.post('/auth/reset-password', { token, password }).then((r) => r.data),

  logout: (refreshToken: string) => apiClient.post('/auth/logout', { refreshToken }).then((r) => r.data),
};
