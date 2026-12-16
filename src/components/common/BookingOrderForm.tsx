import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import { useState, forwardRef, useImperativeHandle } from 'react';
import type { BookingOrderFormRef } from '@/types/establishment';
import { useAppDispatch } from '@api/hooks';
import { createBooking } from '@/api/booking/booking.actions';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';

type BookingOrderProps = {
  establishmentId: number;
};

type FieldErrors = Partial<
  Record<'bookingDate' | 'bookingTime' | 'numberOfGuests', string>
>;

const todayLocal = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const BookingOrderForm = forwardRef<BookingOrderFormRef, BookingOrderProps>(
  ({ establishmentId }, ref) => {
    const dispatch = useAppDispatch();
    const today = todayLocal();

    const [bookingDate, setBookingDate] = useState(today);
    const [bookingTime, setBookingTime] = useState('');
    const [numberOfGuests, setNumberOfGuests] = useState('2');
    const [errors, setErrors] = useState<FieldErrors>({});

    const validate = (): FieldErrors => {
      const next: FieldErrors = {};
      const guests = Number(numberOfGuests);

      if (!bookingDate) next.bookingDate = 'Choose a date.';
      else if (bookingDate < today)
        next.bookingDate = 'Choose today or a later date.';
      if (!bookingTime) next.bookingTime = 'Choose a time.';
      if (!Number.isInteger(guests) || guests < 1)
        next.numberOfGuests = 'Enter at least 1 guest.';

      return next;
    };

    const handleSubmit = async () => {
      const validationErrors = validate();
      setErrors(validationErrors);
      if (Object.keys(validationErrors).length > 0) return false;

      try {
        await dispatch(
          createBooking({
            establishment: establishmentId,
            bookingDate,
            bookingTime,
            numberOfGuests: Number(numberOfGuests),
          })
        ).unwrap();
        return true;
      } catch (error) {
        dispatch(addError(convertError(error, 'Could not create booking')));
        return false;
      }
    };

    useImperativeHandle(ref, () => ({
      submit: handleSubmit,
    }));

    const errorText = (field: keyof FieldErrors) =>
      errors[field] && (
        <p id={`${field}-error`} className="text-sm text-destructive">
          {errors[field]}
        </p>
      );

    return (
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="bookingDate">Date</Label>
          <Input
            id="bookingDate"
            type="date"
            min={today}
            value={bookingDate}
            onChange={e => setBookingDate(e.target.value)}
            aria-invalid={Boolean(errors.bookingDate)}
            aria-describedby={
              errors.bookingDate ? 'bookingDate-error' : undefined
            }
          />
          {errorText('bookingDate')}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bookingTime">Time</Label>
          <Input
            id="bookingTime"
            type="time"
            value={bookingTime}
            onChange={e => setBookingTime(e.target.value)}
            aria-invalid={Boolean(errors.bookingTime)}
            aria-describedby={
              errors.bookingTime ? 'bookingTime-error' : undefined
            }
          />
          {errorText('bookingTime')}
        </div>

        <div className="space-y-2">
          <Label htmlFor="numberOfGuests">Guests</Label>
          <Input
            id="numberOfGuests"
            type="number"
            min={1}
            inputMode="numeric"
            value={numberOfGuests}
            onChange={e => setNumberOfGuests(e.target.value)}
            aria-invalid={Boolean(errors.numberOfGuests)}
            aria-describedby={
              errors.numberOfGuests ? 'numberOfGuests-error' : undefined
            }
          />
          {errorText('numberOfGuests')}
        </div>
      </div>
    );
  }
);

export default BookingOrderForm;
