import { SCHEDULE_DAYS } from '@/types/schedule';
import type { ScheduleType, ScheduleDays } from '@/types/schedule';

const timeToMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const isNowOpen = (schedule: ScheduleType, currentMinutes: number) => {
  const open = timeToMinutes(schedule.openTime);
  const close = timeToMinutes(schedule.closeTime);

  if (close < open) {
    return currentMinutes >= open || currentMinutes < close;
  }

  return currentMinutes >= open && currentMinutes < close;
};

export const getEstablishmentStatus = (
  schedules: ScheduleType[],
  now = new Date()
) => {
  const today: ScheduleDays = SCHEDULE_DAYS[now.getDay()];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const todaySchedule = schedules.find(s => s.day === today);

  if (todaySchedule && isNowOpen(todaySchedule, currentMinutes)) {
    return {
      open: true,
    };
  }

  for (let i = 0; i < 7; i++) {
    const day = SCHEDULE_DAYS[(SCHEDULE_DAYS.indexOf(today) + i) % 7];
    const sch = schedules.find(s => s.day === day);
    if (!sch) continue;

    if (i > 0 || currentMinutes < timeToMinutes(sch.openTime)) {
      return {
        open: false,
      };
    }
  }

  return {
    open: false,
  };
};

const pad = (value: number) => String(value).padStart(2, '0');
const minutesToTime = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

export const SLOT_MINUTES = 30;
export const LAST_SLOT_BEFORE_CLOSE = 60;

export const getScheduleForDate = (schedules: ScheduleType[], date: Date) =>
  schedules.find(s => s.day === SCHEDULE_DAYS[date.getDay()]);

export const getTimeSlots = (
  schedules: ScheduleType[],
  date: Date,
  now = new Date()
) => {
  const schedule = getScheduleForDate(schedules, date);
  if (!schedule) return [];

  const open = timeToMinutes(schedule.openTime);
  let close = timeToMinutes(schedule.closeTime);
  if (close <= open) close = 24 * 60;
  const last = Math.min(close - LAST_SLOT_BEFORE_CLOSE, 24 * 60 - SLOT_MINUTES);

  const isToday = date.toDateString() === now.toDateString();
  const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + 15 : 0;

  const slots: string[] = [];
  const first = Math.ceil(open / SLOT_MINUTES) * SLOT_MINUTES;
  for (let minutes = first; minutes <= last; minutes += SLOT_MINUTES) {
    if (minutes >= earliest) slots.push(minutesToTime(minutes));
  }
  return slots;
};

export const getNextBookableDate = (
  schedules: ScheduleType[],
  now = new Date(),
  daysAhead = 14
) => {
  for (let offset = 0; offset < daysAhead; offset++) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset
    );
    if (getTimeSlots(schedules, date, now).length > 0) return date;
  }
  return undefined;
};

export type OpeningStatus =
  | { state: 'open'; until: string }
  | { state: 'opens'; at: string; today: boolean; day: ScheduleDays }
  | { state: 'closed' };

export const getOpeningStatus = (
  schedules: ScheduleType[],
  now = new Date()
): OpeningStatus => {
  const current = now.getHours() * 60 + now.getMinutes();
  const todayIndex = now.getDay();
  const today = schedules.find(s => s.day === SCHEDULE_DAYS[todayIndex]);

  if (today && isNowOpen(today, current))
    return { state: 'open', until: today.closeTime.slice(0, 5) };

  const yesterday = schedules.find(
    s => s.day === SCHEDULE_DAYS[(todayIndex + 6) % 7]
  );
  if (
    yesterday &&
    timeToMinutes(yesterday.closeTime) < timeToMinutes(yesterday.openTime) &&
    current < timeToMinutes(yesterday.closeTime)
  )
    return { state: 'open', until: yesterday.closeTime.slice(0, 5) };

  for (let offset = 0; offset < 7; offset++) {
    const day = SCHEDULE_DAYS[(todayIndex + offset) % 7];
    const schedule = schedules.find(s => s.day === day);
    if (!schedule) continue;
    if (offset === 0 && current >= timeToMinutes(schedule.openTime)) continue;
    return {
      state: 'opens',
      at: schedule.openTime.slice(0, 5),
      today: offset === 0,
      day,
    };
  }
  return { state: 'closed' };
};

const shortDay = (day: string) => day[0] + day.slice(1, 3).toLowerCase();

export const openingStatusText = (status: OpeningStatus) => {
  if (status.state === 'open') return `Open until ${status.until}`;
  if (status.state === 'opens')
    return status.today
      ? `Opens at ${status.at}`
      : `Opens ${shortDay(status.day)} at ${status.at}`;
  return 'Closed';
};
