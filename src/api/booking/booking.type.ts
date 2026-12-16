export type CreateBookingPayload = {
  establishment: number;
  /** Local date as YYYY-MM-DD. */
  bookingDate: string;
  bookingTime: string;
  numberOfGuests: number;
};
