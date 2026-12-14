import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { getErrorMessage } from '@api/getErrorMessage';
import type { RootState } from '@api/store';
import { authService } from '@api/auth/auth.service';
import type { RegisterPayload, LoginPayload } from '@api/auth/auth.type';

export const register = createAsyncThunk(
  'auth/register',
  async (data: RegisterPayload, { rejectWithValue }) => {
    try {
      const response = await authService.register(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (data: LoginPayload, { rejectWithValue }) => {
    try {
      const response = await authService.login(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const logout = createAsyncThunk<void, void, { state: RootState }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const refreshAccessToken = createAsyncThunk<
  { accessToken: string; refreshToken: string },
  void,
  {
    state: RootState;
    rejectValue: { status?: number; message: string };
  }
>('auth/refresh', async (_, { getState, rejectWithValue }) => {
  try {
    const { refreshToken } = getState().auth;

    if (!refreshToken) {
      return rejectWithValue({
        message: 'Refresh token not found',
      });
    }

    const response = await authService.refreshAccessToken(refreshToken);
    return response.data;
  } catch (error) {
    return rejectWithValue({
      status: isAxiosError(error) ? error.response?.status : undefined,
      message: getErrorMessage(error, 'Refresh failed'),
    });
  }
});
