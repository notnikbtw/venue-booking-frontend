import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ScheduleType } from '@/types/schedule';
import { scheduleService } from '@/api/schedule/schedule.service';
import type { CreateSchedulePayload } from '@/api/schedule/schedule.type';

export const createSchedule = createAsyncThunk<
  ScheduleType,
  CreateSchedulePayload,
  { rejectValue: string }
>('schedule/create', async (data, { rejectWithValue }) => {
  try {
    const response = await scheduleService.createSchedule(data);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failed to create schedule'
    );
  }
});

export const getSchedulesByEstablishment = createAsyncThunk<
  ScheduleType[],
  number,
  { rejectValue: string }
>('schedule/id', async (establishmentId, { rejectWithValue }) => {
  try {
    const response =
      await scheduleService.getSchedulesByEstablishment(establishmentId);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failder to get schedules'
    );
  }
});

export const deleteSchedules = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>('schedule/delete', async (id, { rejectWithValue }) => {
  try {
    await scheduleService.deleteSchedules(id);
    return id;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failder to delete schedules'
    );
  }
});
