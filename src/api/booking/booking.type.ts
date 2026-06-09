export type CreateBookingPayload = {
  establishment: number;
  bookingDate: Date;
  bookingTime: string;
  numberOfGuests: number;
};
