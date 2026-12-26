import { useEffect, useId, useMemo, useState } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';
import { addDays, format, startOfDay } from 'date-fns';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { CalendarDays, CircleCheck } from 'lucide-react';
import { Button } from '@components/ui/button';
import { Calendar } from '@components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import FormAlert from '@components/auth/FormAlert';
import { useAppDispatch } from '@api/hooks';
import { createBooking } from '@/api/booking/booking.actions';
import { useSignInRedirect } from '@hooks/useSignInRedirect';
import {
  getNextBookableDate,
  getScheduleForDate,
  getTimeSlots,
} from '@hooks/useSchedule';
import type { ScheduleType } from '@/types/schedule';

const BOOKING_WINDOW_DAYS = 90;
const MAX_GUESTS = 20;

type BookingFormProps = {
  venueId: number;
  totalSeats: number;
  schedules: ScheduleType[] | undefined;
  signedIn: boolean;
};

type Booked = { date: Date; time: string; guests: number };

const bookingErrorMessage = (error: unknown, time: string) => {
  const message = typeof error === 'string' ? error : '';
  if (/not enough seats/i.test(message))
    return `There aren't enough free seats at ${time}. Try another time.`;
  if (/already exists/i.test(message))
    return 'You already have a booking here at that time.';
  if (/exceeds total seats/i.test(message))
    return 'That party is bigger than this venue can seat.';
  return "We couldn't send your booking. Check your connection and try again.";
};

const BookingForm = ({
  venueId,
  totalSeats,
  schedules,
  signedIn,
}: BookingFormProps) => {
  const dispatch = useAppDispatch();
  const redirectToSignIn = useSignInRedirect();
  const ids = { date: useId(), guests: useId(), time: useId() };

  const [date, setDate] = useState<Date | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guests, setGuests] = useState('2');
  const [time, setTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeMissing, setTimeMissing] = useState(false);
  const [booked, setBooked] = useState<Booked | null>(null);

  const today = startOfDay(new Date());
  const lastDay = addDays(today, BOOKING_WINDOW_DAYS);
  const firstDate = useMemo(
    () => (schedules ? getNextBookableDate(schedules) : undefined),
    [schedules]
  );

  useEffect(() => {
    if (!date && firstDate) setDate(firstDate);
  }, [date, firstDate]);

  const slots = useMemo(
    () => (schedules && date ? getTimeSlots(schedules, date) : []),
    [schedules, date]
  );

  useEffect(() => {
    if (time && !slots.includes(time)) setTime('');
  }, [slots, time]);

  const guestOptions = Array.from(
    { length: Math.max(1, Math.min(totalSeats || MAX_GUESTS, MAX_GUESTS)) },
    (_, i) => String(i + 1)
  );

  if (!schedules)
    return <p className="text-sm text-muted-foreground">Loading times…</p>;

  if (schedules.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        This venue hasn't published its opening hours yet, so it can't take
        bookings online.
      </p>
    );

  if (booked)
    return (
      <div role="status" className="flex flex-col gap-3">
        <p className="flex items-center gap-2 font-semibold">
          <CircleCheck className="size-5 text-success" aria-hidden="true" />
          Booking requested
        </p>
        <p className="text-sm">
          {format(booked.date, 'EEEE d MMMM')} at {booked.time}, {booked.guests}{' '}
          {booked.guests === 1 ? 'guest' : 'guests'}.
        </p>
        <p className="text-sm text-muted-foreground">
          The venue will confirm it. You can follow it in your bookings.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/settings?tab=bookings">See your bookings</Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setBooked(null);
              setTime('');
            }}
          >
            Book another time
          </Button>
        </div>
      </div>
    );

  const isDisabledDay = (day: Date) =>
    day < today || day > lastDay || !getScheduleForDate(schedules, day);

  const submit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signedIn) {
      redirectToSignIn();
      return;
    }
    if (!date || !time) {
      setTimeMissing(true);
      document.getElementById(ids.time)?.querySelector('button')?.focus();
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await dispatch(
        createBooking({
          establishment: venueId,
          bookingDate: format(date, 'yyyy-MM-dd'),
          bookingTime: time,
          numberOfGuests: Number(guests),
        })
      ).unwrap();
      setBooked({ date, time, guests: Number(guests) });
    } catch (rejection) {
      setError(bookingErrorMessage(rejection, time));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-busy={submitting}
      className="flex flex-col gap-5"
    >
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.date} className="text-sm font-medium">
            Date
          </label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                id={ids.date}
                type="button"
                variant="outline"
                className="h-11 justify-start font-normal"
              >
                <CalendarDays aria-hidden="true" />
                {date ? format(date, 'EEE d MMM') : 'Choose a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={day => {
                  if (!day) return;
                  setDate(day);
                  setTimeMissing(false);
                  setCalendarOpen(false);
                }}
                disabled={isDisabledDay}
                startMonth={today}
                endMonth={lastDay}
                weekStartsOn={1}
                autoFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.guests} className="text-sm font-medium">
            Guests
          </label>
          <Select value={guests} onValueChange={setGuests}>
            <SelectTrigger id={ids.guests} className="h-11! min-w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {guestOptions.map(option => (
                <SelectItem key={option} value={option}>
                  {option} {option === '1' ? 'guest' : 'guests'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p id={`${ids.time}-label`} className="text-sm font-medium">
          Time
        </p>
        {slots.length > 0 ? (
          <RadioGroupPrimitive.Root
            id={ids.time}
            aria-labelledby={`${ids.time}-label`}
            aria-describedby={timeMissing ? `${ids.time}-error` : undefined}
            aria-invalid={timeMissing || undefined}
            value={time}
            onValueChange={value => {
              setTime(value);
              setTimeMissing(false);
              setError(null);
            }}
            className="grid max-h-52 grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2 overflow-y-auto p-0.5"
          >
            {slots.map(slot => (
              <RadioGroupPrimitive.Item
                key={slot}
                value={slot}
                className="h-10 border border-input text-sm tabular-nums outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
              >
                {slot}
              </RadioGroupPrimitive.Item>
            ))}
          </RadioGroupPrimitive.Root>
        ) : (
          <p className="text-sm text-muted-foreground">
            {date
              ? `No times left on ${format(date, 'EEEE d MMMM')}. Choose another day.`
              : 'No open days in the next two weeks.'}
          </p>
        )}
        {timeMissing && (
          <p
            id={`${ids.time}-error`}
            role="alert"
            className="text-sm text-destructive"
          >
            Choose a time.
          </p>
        )}
      </div>

      <FormAlert message={error} />

      <Button type="submit" className="h-11" disabled={submitting}>
        {!signedIn
          ? 'Sign in to book'
          : submitting
            ? 'Sending request…'
            : 'Request booking'}
      </Button>
      <p className="-mt-2 text-xs text-muted-foreground">
        {signedIn
          ? 'The venue confirms your request. Nothing is charged.'
          : "You'll come back here after signing in."}
      </p>
    </form>
  );
};

export default BookingForm;
