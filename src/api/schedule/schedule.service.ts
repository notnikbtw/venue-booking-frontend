import axios from 'axios';
import axiosInstance from '@/api/axiosInstance';
import type { CreateSchedulesPayload } from '@/api/schedule/schedule.type';
import type { ScheduleType } from '@/types/schedule';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/schedule';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const scheduleService = {
  createSchedules: (data: CreateSchedulesPayload) =>
    axiosInstance.post<ScheduleType[]>(`${API_URL}${SLICE_URL}`, data),

  getSchedulesByEstablishment: (establishmentId: number) =>
    axios.get<ScheduleType[]>(`${API_URL}${SLICE_URL}/${establishmentId}`),

  updateSchedule: (id: number, data: { openTime: string; closeTime: string }) =>
    axiosInstance.patch<ScheduleType>(`${API_URL}${SLICE_URL}/${id}`, data),

  deleteSchedule: (id: number) =>
    axiosInstance.delete(`${API_URL}${SLICE_URL}/${id}`),
};
