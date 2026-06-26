const ACCESS_TOKEN_KEY = 'wfx_access_token';
const REFRESH_TOKEN_KEY = 'wfx_refresh_token';

export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY) ?? sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string, rememberMe: boolean): void {
  const store = rememberMe ? localStorage : sessionStorage;
  store.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearAuthStorage(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}
