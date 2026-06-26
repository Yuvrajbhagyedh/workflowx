import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi, AuthUser, LoginPayload } from '@/services/authApi';
import { clearAuthStorage, setAccessToken, setRefreshToken } from '@/services/tokenStorage';

interface AuthState {
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'error';
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  error: null,
};

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (payload: LoginPayload) => {
    const result = await authApi.login(payload);
    setAccessToken(result.accessToken);
    setRefreshToken(result.refreshToken, payload.rememberMe);
    return result.user;
  }
);

export const logoutThunk = createAsyncThunk('auth/logout', async (refreshToken: string) => {
  await authApi.logout(refreshToken);
  clearAuthStorage();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Login failed';
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
