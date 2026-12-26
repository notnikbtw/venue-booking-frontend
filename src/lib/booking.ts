import type { BookingType } from '@/types/booking';

export const bookingStart = (booking: BookingType) =>
  new Date(
    `${String(booking.bookingDate).slice(0, 10)}T${booking.bookingTime.slice(0, 5)}`
  );

export type DatedBooking = { booking: BookingType; start: Date };

export const splitBookings = (bookings: BookingType[], now = new Date()) => {
  const withStart = bookings.map(booking => ({
    booking,
    start: bookingStart(booking),
  }));
  const upcoming = withStart
    .filter(
      ({ booking, start }) => booking.status !== 'CANCELLED' && start >= now
    )
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const past = withStart
    .filter(item => !upcoming.includes(item))
    .sort((a, b) => b.start.getTime() - a.start.getTime());
  return { upcoming, past };
};

export const guestCount = (count: number) =>
  `${count} ${count === 1 ? 'guest' : 'guests'}`;

export const shortDateFormat = (date: Date) =>
  date.getFullYear() === new Date().getFullYear() ? 'EEE d MMM' : 'EEE d MMM yyyy';
