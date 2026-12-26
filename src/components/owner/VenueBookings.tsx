import { useCallback, useEffect, useState } from 'react';
import { format, isToday, isTomorrow } from 'date-fns';
import { useAppDispatch } from '@api/hooks';
import { getBookingsByEstablishment } from '@/api/booking/booking.actions';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import FormAlert from '@components/auth/FormAlert';
import BookingStatusTag from '@components/bookings/BookingStatusTag';
import {
  guestCount,
  shortDateFormat,
  splitBookings,
  type DatedBooking,
} from '@/lib/booking';
import type { BookingType } from '@/types/booking';

const PAST_PAGE = 10;

const dayHeading = (date: Date) =>
  isToday(date)
    ? 'Today'
    : isTomorrow(date)
      ? 'Tomorrow'
      : format(date, shortDateFormat(date));

const groupByDay = (items: DatedBooking[]) => {
  const groups: { key: string; date: Date; items: DatedBooking[] }[] = [];
  for (const item of items) {
    const key = format(item.start, 'yyyy-MM-dd');
    const group = groups.at(-1);
    if (group?.key === key) group.items.push(item);
    else groups.push({ key, date: item.start, items: [item] });
  }
  return groups;
};

const GuestRow = ({
  booking,
  start,
  withDate,
}: DatedBooking & { withDate?: boolean }) => (
  <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3">
    <time
      dateTime={start.toISOString()}
      className="w-14 text-sm font-semibold tabular-nums sm:w-auto"
    >
      {withDate
        ? format(start, `${shortDateFormat(start)}, HH:mm`)
        : format(start, 'HH:mm')}
    </time>
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium">
        {booking.user?.name ?? 'Guest'}
      </span>
      <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
        {guestCount(booking.numberOfGuests)}
        {booking.user?.phoneNumber && (
          <a
            href={`tel:${booking.user.phoneNumber}`}
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            {booking.user.phoneNumber}
          </a>
        )}
      </span>
    </div>
    <BookingStatusTag status={booking.status} />
  </li>
);

const VenueBookings = ({ venueId }: { venueId: number }) => {
  const dispatch = useAppDispatch();
  const [bookings, setBookings] = useState<BookingType[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pastShown, setPastShown] = useState(PAST_PAGE);

  const load = useCallback(() => {
    setFailed(false);
    dispatch(getBookingsByEstablishment(venueId))
      .unwrap()
      .then(setBookings)
      .catch(() => setFailed(true));
  }, [dispatch, venueId]);

  useEffect(load, [load]);

  if (failed && !bookings) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Bookings didn't load. Check your connection and try again." />
        <Button variant="outline" size="sm" onClick={load}>
          Try again
        </Button>
      </div>
    );
  }

  if (!bookings) {
    return (
      <div
        role="status"
        aria-label="Loading bookings"
        className="flex flex-col gap-4"
      >
        {[0, 1, 2].map(i => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (!bookings.length) {
    return (
      <div className="flex flex-col gap-2 border border-dashed p-6">
        <p className="font-semibold">No bookings yet</p>
        <p className="text-sm text-muted-foreground">
          When guests book a table, their requests show up here with their name,
          phone number and party size.
        </p>
      </div>
    );
  }

  const { upcoming, past } = splitBookings(bookings);
  const days = groupByDay(upcoming);

  return (
    <div className="flex flex-col gap-10">
      <p className="text-sm text-muted-foreground">
        New bookings arrive as requests. Confirming or declining them here isn't
        available yet, so call the guest if you need to change anything.
      </p>

      <section aria-labelledby="owner-upcoming" className="flex flex-col gap-4">
        <h2 id="owner-upcoming" className="text-lg font-semibold">
          Upcoming
        </h2>
        {days.length ? (
          days.map(day => (
            <div key={day.key} className="flex flex-col">
              <h3 className="flex items-baseline gap-2 text-sm font-semibold text-muted-foreground">
                {dayHeading(day.date)}
                <span className="font-normal">
                  {guestCount(
                    day.items.reduce(
                      (sum, item) => sum + item.booking.numberOfGuests,
                      0
                    )
                  )}
                </span>
              </h3>
              <ul className="flex flex-col divide-y">
                {day.items.map(item => (
                  <GuestRow key={item.booking.id} {...item} />
                ))}
              </ul>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No upcoming bookings.</p>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="owner-past" className="flex flex-col">
          <h2 id="owner-past" className="text-lg font-semibold">
            Past and cancelled
          </h2>
          <ul className="flex flex-col divide-y opacity-80">
            {past.slice(0, pastShown).map(item => (
              <GuestRow key={item.booking.id} {...item} withDate />
            ))}
          </ul>
          {past.length > pastShown && (
            <Button
              variant="outline"
              size="sm"
              className="mt-2 self-start"
              onClick={() => setPastShown(shown => shown + PAST_PAGE)}
            >
              Show more
            </Button>
          )}
        </section>
      )}
    </div>
  );
};

export default VenueBookings;
