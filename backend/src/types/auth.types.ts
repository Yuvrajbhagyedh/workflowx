export type RoleName = 'ADMIN' | 'HR' | 'MANAGER' | 'EMPLOYEE';

export interface JwtAccessPayload {
  userId: number;
  email: string;
  role: RoleName;
}

export interface JwtRefreshPayload {
  userId: number;
  sessionId: string;
}

export interface AuthenticatedUser {
  userId: number;
  email: string;
  role: RoleName;
}
