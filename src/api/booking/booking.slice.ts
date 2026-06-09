import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BookingType } from '@/types/booking';
import {
  createBooking,
  getAllBookings,
  getCurrentUserBookings,
  getBookingsByEstablishment,
  getBookingById,
} from '@/api/booking/booking.actions';

interface BookingState {
  booking: BookingType | null;
  bookings: BookingType[];
  loading: boolean;
  error: string | null;
  fetched: boolean;
}

const initialState: BookingState = {
  booking: null,
  bookings: [],
  loading: false,
  error: null,
  fetched: false,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(createBooking.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        createBooking.fulfilled,
        (state, action: PayloadAction<BookingType>) => {
          state.loading = false;
          state.booking = action.payload;
        }
      )
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
      })

      .addCase(getAllBookings.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(getAllBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
      })

      .addCase(getCurrentUserBookings.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCurrentUserBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
        state.fetched = true;
      })
      .addCase(getCurrentUserBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
        state.fetched = true;
      })

      .addCase(getBookingsByEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getBookingsByEstablishment.fulfilled,
        (state, action: PayloadAction<BookingType[]>) => {
          state.loading = false;
          state.bookings = action.payload;
        }
      )
      .addCase(getBookingsByEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch bookings';
      })

      .addCase(getBookingById.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBookingById.fulfilled, (state, action) => {
        state.loading = false;
        state.booking = action.payload;
      })
      .addCase(getBookingById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch booking';
      });
  },
});

export default bookingSlice.reducer;
