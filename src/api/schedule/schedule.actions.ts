import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage } from '@api/getErrorMessage';
import type { ScheduleType } from '@/types/schedule';
import { scheduleService } from '@/api/schedule/schedule.service';
import type {
  CreateSchedulesPayload,
  SaveOpeningHoursPayload,
} from '@/api/schedule/schedule.type';

export const getSchedulesByEstablishment = createAsyncThunk<
  ScheduleType[],
  number,
  { rejectValue: string }
>('schedule/id', async (establishmentId, { rejectWithValue }) => {
  try {
    const response =
      await scheduleService.getSchedulesByEstablishment(establishmentId);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Hours didn't load."));
  }
});

const hhmm = (time: string) => time.slice(0, 5);

export const saveOpeningHours = createAsyncThunk<
  ScheduleType[],
  SaveOpeningHoursPayload,
  { rejectValue: string }
>(
  'schedule/save',
  async ({ establishmentId, existing, hours }, { rejectWithValue }) => {
    const updates: Promise<unknown>[] = [];
    const removals: number[] = [];
    const created: CreateSchedulesPayload['scheduleItems'] = [];

    for (const day of hours) {
      const [current, ...extra] = existing.filter(s => s.day === day.day);
      removals.push(...extra.map(s => s.id));
      if (!day.open) {
        if (current) removals.push(current.id);
        continue;
      }
      if (!current) {
        const same = created.find(
          item => item.openTime === day.from && item.closeTime === day.to
        );
        if (same) same.day.push(day.day);
        else
          created.push({
            day: [day.day],
            openTime: day.from,
            closeTime: day.to,
          });
      } else if (
        hhmm(current.openTime) !== day.from ||
        hhmm(current.closeTime) !== day.to
      ) {
        updates.push(
          scheduleService.updateSchedule(current.id, {
            openTime: day.from,
            closeTime: day.to,
          })
        );
      }
    }

    let failure: unknown = null;
    try {
      if (created.length)
        updates.push(
          scheduleService.createSchedules({
            establishmentId,
            scheduleItems: created,
          })
        );
      await Promise.all(updates);
      await Promise.all(removals.map(id => scheduleService.deleteSchedule(id)));
    } catch (error) {
      failure = error;
    }

    try {
      const response =
        await scheduleService.getSchedulesByEstablishment(establishmentId);
      if (failure)
        return rejectWithValue(
          getErrorMessage(failure, "Opening hours couldn't be saved.")
        );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(failure ?? error, "Opening hours couldn't be saved.")
      );
    }
  }
);
