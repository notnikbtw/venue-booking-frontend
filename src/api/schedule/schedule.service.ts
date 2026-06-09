import axios from 'axios';
import axiosInstance from '@/api/axiosInstance';
import type { CreateSchedulePayload } from '@/api/schedule/schedule.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/schedule';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const scheduleService = {
  createSchedule: (data: CreateSchedulePayload) =>
    axiosInstance.post(`${API_URL}${SLICE_URL}`, data),

  getSchedulesByEstablishment: (establishmentId: number) =>
    axios.get(`${API_URL}${SLICE_URL}/${establishmentId}`),

  deleteSchedules: (id: number) =>
    axiosInstance.delete(`${API_URL}${SLICE_URL}/${id}`),
};
