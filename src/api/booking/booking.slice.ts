import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import { login, logout } from '@api/auth/auth.actions';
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
  mine: BookingType[];
  mineStatus: 'idle' | 'loading' | 'ready' | 'failed';
}

const initialState: BookingState = {
  booking: null,
  bookings: [],
  loading: false,
  error: null,
  mine: [],
  mineStatus: 'idle',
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
        state.mineStatus = 'loading';
      })
      .addCase(getCurrentUserBookings.fulfilled, (state, action) => {
        state.mine = action.payload;
        state.mineStatus = 'ready';
      })
      .addCase(getCurrentUserBookings.rejected, state => {
        state.mineStatus = 'failed';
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
      })
      .addMatcher(isAnyOf(login.fulfilled, logout.fulfilled), state => {
        state.mine = [];
        state.mineStatus = 'idle';
      });
  },
});

export default bookingSlice.reducer;
