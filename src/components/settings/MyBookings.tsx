import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { getCurrentUserBookings } from '@/api/booking/booking.actions';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import FormAlert from '@components/auth/FormAlert';
import { mediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';
import type { BookingType } from '@/types/booking';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

const PAST_PAGE = 5;

const STATUS: Record<
  BookingType['status'],
  { label: string; className: string }
> = {
  PENDING: { label: 'Requested', className: 'border-primary/50 text-primary' },
  CONFIRMED: {
    label: 'Confirmed',
    className: 'border-success/50 text-success',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'border-border text-muted-foreground',
  },
};

const bookingStart = (booking: BookingType) =>
  new Date(
    `${String(booking.bookingDate).slice(0, 10)}T${booking.bookingTime.slice(0, 5)}`
  );

const splitBookings = (bookings: BookingType[], now: Date) => {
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

const BookingRow = ({
  booking,
  start,
  past,
}: {
  booking: BookingType;
  start: Date;
  past?: boolean;
}) => {
  const venue = booking.establishment;
  const status = STATUS[booking.status];
  const guests = booking.numberOfGuests;
  const venueHref = venue ? `/establishment/${venue.id}` : undefined;

  return (
    <li className="flex items-center gap-4 py-4">
      <img
        src={mediaUrl(venue?.coverPhoto) ?? venuePlaceholder}
        alt=""
        className={cn(
          'size-14 shrink-0 object-cover sm:size-16',
          past && 'opacity-60 grayscale'
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {venueHref ? (
          <Link
            to={venueHref}
            className={cn(
              'truncate font-semibold hover:underline underline-offset-4',
              past && 'text-muted-foreground'
            )}
          >
            {venue.name}
          </Link>
        ) : (
          <span className="truncate font-semibold text-muted-foreground">
            Venue no longer listed
          </span>
        )}
        <p className="text-sm text-muted-foreground">
          <time dateTime={start.toISOString()}>
            {format(
              start,
              start.getFullYear() === new Date().getFullYear()
                ? 'EEE d MMM, HH:mm'
                : 'EEE d MMM yyyy, HH:mm'
            )}
          </time>
          , {guests} {guests === 1 ? 'guest' : 'guests'}
        </p>
      </div>
      <span
        className={cn(
          'shrink-0 border px-2 py-0.5 text-xs font-medium',
          status.className
        )}
      >
        {status.label}
      </span>
    </li>
  );
};

const LoadingRows = () => (
  <ul aria-hidden="true" className="flex flex-col divide-y">
    {[0, 1, 2].map(i => (
      <li key={i} className="flex items-center gap-4 py-4">
        <Skeleton className="size-14 sm:size-16" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </li>
    ))}
  </ul>
);

const FindVenueLink = () => (
  <Button asChild variant="outline" size="sm" className="self-start">
    <Link to="/explore">Find a venue</Link>
  </Button>
);

const MyBookings = () => {
  const dispatch = useAppDispatch();
  const { mine, mineStatus } = useAppSelector(state => state.booking);
  const [pastShown, setPastShown] = useState(PAST_PAGE);

  useEffect(() => {
    void dispatch(getCurrentUserBookings());
  }, [dispatch]);

  const settled = mineStatus === 'ready' || mineStatus === 'failed';

  if (!settled && mine.length === 0) {
    return (
      <div role="status" aria-label="Loading your bookings">
        <LoadingRows />
      </div>
    );
  }

  if (mineStatus === 'failed' && mine.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Your bookings didn't load. Check your connection and try again." />
        <Button
          variant="outline"
          size="sm"
          onClick={() => dispatch(getCurrentUserBookings())}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (mine.length === 0) {
    return (
      <div className="flex flex-col gap-3 border border-dashed p-6">
        <p className="font-semibold">No bookings yet</p>
        <p className="text-sm text-muted-foreground">
          When you book a table, it shows up here with its status.
        </p>
        <FindVenueLink />
      </div>
    );
  }

  const { upcoming, past } = splitBookings(mine, new Date());

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="upcoming-bookings" className="flex flex-col">
        <h2 id="upcoming-bookings" className="text-lg font-semibold">
          Upcoming
        </h2>
        {upcoming.length ? (
          <ul className="flex flex-col divide-y">
            {upcoming.map(item => (
              <BookingRow key={item.booking.id} {...item} />
            ))}
          </ul>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              No upcoming bookings.
            </p>
            <FindVenueLink />
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-bookings" className="flex flex-col">
          <h2 id="past-bookings" className="text-lg font-semibold">
            Past and cancelled
          </h2>
          <ul className="flex flex-col divide-y">
            {past.slice(0, pastShown).map(item => (
              <BookingRow key={item.booking.id} {...item} past />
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

export default MyBookings;
