import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { getErrorMessage } from '@api/getErrorMessage';
import type { RootState } from '@api/store';
import { authService } from '@api/auth/auth.service';
import type { RegisterPayload, LoginPayload } from '@api/auth/auth.type';

export const WRONG_CREDENTIALS_MESSAGE = 'Email or password is incorrect.';
export const ACCOUNT_EXISTS_MESSAGE =
  'An account with this email or phone number already exists.';

export const register = createAsyncThunk(
  'auth/register',
  async (data: RegisterPayload, { rejectWithValue }) => {
    try {
      const response = await authService.register(data);
      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        return rejectWithValue(ACCOUNT_EXISTS_MESSAGE);
      }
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
      if (isAxiosError(error) && error.response?.status === 401) {
        return rejectWithValue(WRONG_CREDENTIALS_MESSAGE);
      }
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
