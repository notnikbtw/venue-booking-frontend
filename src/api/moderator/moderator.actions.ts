import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage } from '@api/getErrorMessage';
import { moderatorService } from '@/api/moderator/moderator.service';
import type {
  AddModeratorPayload,
  RemoveModeratorPayload,
} from '@/api/moderator/moderator.type';

export const getEstablishmentModerators = createAsyncThunk(
  'moderators/get',
  async (establishmentId: number, { rejectWithValue }) => {
    try {
      const response =
        await moderatorService.getEstablishmentModerators(establishmentId);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const addEstablishmentModerator = createAsyncThunk(
  'moderators/add',
  async (payload: AddModeratorPayload, { rejectWithValue }) => {
    try {
      const response =
        await moderatorService.addEstablishmentModerator(payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const removeEstablishmentModerator = createAsyncThunk(
  'moderators/remove',
  async (payload: RemoveModeratorPayload, { rejectWithValue }) => {
    try {
      const response =
        await moderatorService.removeEstablishmentModerator(payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
