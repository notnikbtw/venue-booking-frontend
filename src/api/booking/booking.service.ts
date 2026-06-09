import axios from 'axios';
import axiosInstance from '@/api/axiosInstance';
import type { CreateBookingPayload } from '@/api/booking/booking.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/booking';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const bookingService = {
  createBooking: (data: CreateBookingPayload) =>
    axiosInstance.post(`${API_URL}${SLICE_URL}`, data),

  getAllBookings: () => axios.get(`${API_URL}${SLICE_URL}`),

  getCurrentUserBookings: () =>
    axiosInstance.get(`${API_URL}${SLICE_URL}/my-bookings`),

  getBookingsByEstablishment: (establishmentId: number) =>
    axios.get(`${API_URL}${SLICE_URL}/establishment/${establishmentId}`),

  getBookingById: (bookingId: number) =>
    axiosInstance.get(`${API_URL}${SLICE_URL}/${bookingId}`),
};
