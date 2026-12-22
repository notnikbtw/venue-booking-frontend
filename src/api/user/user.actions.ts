import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage } from '@api/getErrorMessage';
import type { UserType } from '@/types/user';
import type { PageType } from '@/types/pagination';
import type { RootState } from '@api/store';
import { userService } from '@/api/user/user.service';
import type {
  GetAllUsersParams,
  UpdateCurrentUserPayload,
  UpdateUserByIdPayload,
  DeleteUserPayload,
} from '@/api/user/user.type';

export const getCurrentUser = createAsyncThunk<
  UserType,
  void,
  { state: RootState }
>('user/me', async (_, { rejectWithValue }) => {
  try {
    const response = await userService.getCurrentUser();
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const getUserById = createAsyncThunk<
  UserType,
  number,
  { rejectValue: string }
>('user/getUserById', async (id, { rejectWithValue }) => {
  try {
    const response = await userService.getUserById(id);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const getAllUsers = createAsyncThunk<
  PageType<UserType>,
  GetAllUsersParams,
  { rejectValue: string }
>('users/all', async (params = {}, { rejectWithValue }) => {
  try {
    const response = await userService.getAllUsers(params);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateCurrentUser = createAsyncThunk<
  UserType,
  UpdateCurrentUserPayload,
  { rejectValue: string }
>('users/updateMe', async (data, { rejectWithValue }) => {
  try {
    const response = await userService.updateCurrentUser(data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateUserById = createAsyncThunk<
  UserType,
  UpdateUserByIdPayload,
  { rejectValue: string }
>('users/updateUserById', async (payload, { rejectWithValue }) => {
  try {
    const response = await userService.updateUserById(payload);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteUser = createAsyncThunk<
  UserType,
  DeleteUserPayload,
  { rejectValue: string }
>('user/delete', async (payload, { rejectWithValue }) => {
  try {
    const response = await userService.deleteUser(payload);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});
