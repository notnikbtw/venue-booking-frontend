import { createSlice } from '@reduxjs/toolkit';
import type { ScheduleType } from '@/types/schedule';
import {
  createSchedule,
  getSchedulesByEstablishment,
  deleteSchedules,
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
      .addCase(createSchedule.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSchedule.fulfilled, (state, action) => {
        state.loading = false;
        const estId =
          action.payload.establishmentId || action.meta.arg.establishmentId;
        if (!state.schedule[estId]) {
          state.schedule[estId] = [];
        }
        state.schedule[estId].push(action.payload);
      })
      .addCase(createSchedule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(getSchedulesByEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSchedulesByEstablishment.fulfilled, (state, action) => {
        state.loading = false;
        const establishmentId = action.meta.arg;
        state.schedule[establishmentId] = action.payload;
      })
      .addCase(getSchedulesByEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(deleteSchedules.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSchedules.fulfilled, (state, action) => {
        state.loading = false;
        Object.keys(state.schedule).forEach(estId => {
          state.schedule[+estId] = state.schedule[+estId].filter(
            s => s.id !== action.payload
          );
        });
      })
      .addCase(deleteSchedules.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export default scheduleSlice.reducer;
