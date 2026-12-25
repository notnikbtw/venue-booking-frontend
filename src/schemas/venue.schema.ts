import { z } from 'zod';
import { SCHEDULE_DAYS } from '@/types/schedule';
import type { OpeningDay } from '@/api/schedule/schedule.type';
import type { ScheduleType } from '@/types/schedule';
import type { EstablishmentType } from '@/types/establishment';

export const WEEK = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const;

export const DESCRIPTION_MAX = 1000;
export const GALLERY_MAX = 10;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const required = (message: string) => z.string().trim().min(1, message);

const openingDaySchema = z
  .object({
    day: z.enum(SCHEDULE_DAYS),
    open: z.boolean(),
    from: z.string(),
    to: z.string(),
  })
  .superRefine((day, ctx) => {
    if (!day.open) return;
    if (!TIME.test(day.from))
      ctx.addIssue({
        code: 'custom',
        path: ['from'],
        message: 'Enter an opening time.',
      });
    if (!TIME.test(day.to))
      ctx.addIssue({
        code: 'custom',
        path: ['to'],
        message: 'Enter a closing time.',
      });
    else if (TIME.test(day.from) && day.to !== '00:00' && day.to <= day.from)
      ctx.addIssue({
        code: 'custom',
        path: ['to'],
        message: 'Close after it opens.',
      });
  });

export const venueSchema = z.object({
  name: required('Enter the venue name.')
    .min(2, 'Use at least 2 characters.')
    .max(100, 'Use 100 characters or fewer.'),
  typeId: required('Choose a type.'),
  description: required('Describe the venue.')
    .min(20, 'Write at least 20 characters.')
    .max(DESCRIPTION_MAX, `Use ${DESCRIPTION_MAX} characters or fewer.`),
  totalSeats: required('Enter the number of seats.')
    .regex(/^\d+$/, 'Enter a whole number.')
    .transform(Number)
    .pipe(
      z
        .number()
        .min(1, 'Enter at least 1 seat.')
        .max(1000, 'Enter 1000 seats or fewer.')
    ),
  city: required('Enter the city.').max(100),
  street: required('Enter the street.').max(100),
  building: required('Enter the building number.').max(20),
  zipCode: z.string().trim().max(12, 'Use 12 characters or fewer.'),
  featureIds: z.array(z.number()),
  hours: z
    .array(openingDaySchema)
    .refine(
      days => days.some(day => day.open),
      'Open at least one day so guests can book.'
    ),
});

export type VenueFormInput = z.input<typeof venueSchema>;
export type VenueFormData = z.output<typeof venueSchema>;

export const DEFAULT_HOURS: OpeningDay[] = WEEK.map(day => ({
  day,
  open: true,
  from: '09:00',
  to: '21:00',
}));

export const hoursFromSchedules = (schedules: ScheduleType[]): OpeningDay[] =>
  WEEK.map(day => {
    const match = schedules.find(s => s.day === day);
    return match
      ? {
          day,
          open: true,
          from: match.openTime.slice(0, 5),
          to: match.closeTime.slice(0, 5),
        }
      : { day, open: false, from: '09:00', to: '21:00' };
  });

export const emptyVenue = (): VenueFormInput => ({
  name: '',
  typeId: '',
  description: '',
  totalSeats: '',
  city: '',
  street: '',
  building: '',
  zipCode: '',
  featureIds: [],
  hours: DEFAULT_HOURS,
});

export const venueToForm = (
  venue: EstablishmentType,
  schedules: ScheduleType[]
): VenueFormInput => ({
  name: venue.name,
  typeId: venue.type ? String(venue.type.id) : '',
  description: venue.description ?? '',
  totalSeats: String(venue.totalSeats ?? ''),
  city: venue.locationDetails?.city ?? '',
  street: venue.locationDetails?.street ?? '',
  building: venue.locationDetails?.building ?? '',
  zipCode: venue.locationDetails?.zipCode ?? '',
  featureIds: venue.features?.map(feature => feature.id) ?? [],
  hours: hoursFromSchedules(schedules),
});
