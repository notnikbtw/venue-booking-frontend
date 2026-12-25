import { createSlice } from '@reduxjs/toolkit';
import type { ScheduleType } from '@/types/schedule';
import {
  getSchedulesByEstablishment,
  saveOpeningHours,
} from '@/api/schedule/schedule.actions';

interface ScheduleState {
  schedule: Record<number, ScheduleType[]>;
  loading: boolean;
  error: string | null;
}

const initialState: ScheduleState = {
  schedule: {},
  loading: false,
  error: null,
};

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(getSchedulesByEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSchedulesByEstablishment.fulfilled, (state, action) => {
        state.loading = false;
        state.schedule[action.meta.arg] = action.payload;
      })
      .addCase(getSchedulesByEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })
      .addCase(saveOpeningHours.fulfilled, (state, action) => {
        state.schedule[action.meta.arg.establishmentId] = action.payload;
      })
      .addCase(saveOpeningHours.rejected, (state, action) => {
        delete state.schedule[action.meta.arg.establishmentId];
      });
  },
});

export default scheduleSlice.reducer;
