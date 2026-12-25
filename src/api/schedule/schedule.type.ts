import type { ScheduleDays, ScheduleType } from '@/types/schedule';

export type OpeningDay = {
  day: ScheduleDays;
  open: boolean;
  from: string;
  to: string;
};

export type CreateSchedulesPayload = {
  establishmentId: number;
  scheduleItems: { day: ScheduleDays[]; openTime: string; closeTime: string }[];
};

export type SaveOpeningHoursPayload = {
  establishmentId: number;
  existing: ScheduleType[];
  hours: OpeningDay[];
};
