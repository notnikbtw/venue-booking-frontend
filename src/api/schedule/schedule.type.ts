import type { ScheduleDays } from '@/types/schedule';

export type CreateSchedulePayload = {
  day: ScheduleDays;
  openTime: string;
  closeTime: string;
  establishmentId: number;
};
