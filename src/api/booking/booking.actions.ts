import { createAsyncThunk } from '@reduxjs/toolkit';
import type { BookingType } from '@/types/booking';
import { bookingService } from '@/api/booking/booking.service';
import type { CreateBookingPayload } from '@/api/booking/booking.type';

export const createBooking = createAsyncThunk<
  BookingType,
  CreateBookingPayload,
  { rejectValue: string }
>('booking/create', async (data, { rejectWithValue }) => {
  try {
    const response = await bookingService.createBooking(data);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failed to create booking'
    );
  }
});

export const getAllBookings = createAsyncThunk<
  BookingType[],
  void,
  { rejectValue: string }
>('booking/getAll', async (_, { rejectWithValue }) => {
  try {
    const response = await bookingService.getAllBookings();
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failed to fetch bookings'
    );
  }
});

export const getCurrentUserBookings = createAsyncThunk<
  BookingType[],
  void,
  { rejectValue: string }
>('booking/getCurrentUser', async (_, { rejectWithValue }) => {
  try {
    const response = await bookingService.getCurrentUserBookings();
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failed to fetch user bookings'
    );
  }
});

export const getBookingsByEstablishment = createAsyncThunk<
  BookingType[],
  number,
  { rejectValue: string }
>(
  'booking/getByEstablishment',
  async (establishmentId, { rejectWithValue }) => {
    try {
      const response =
        await bookingService.getBookingsByEstablishment(establishmentId);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch bookings'
      );
    }
  }
);

export const getBookingById = createAsyncThunk<
  BookingType,
  number,
  { rejectValue: string }
>('booking/getById', async (bookingId, { rejectWithValue }) => {
  try {
    const response = await bookingService.getBookingById(bookingId);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failed to fetch booking'
    );
  }
});
