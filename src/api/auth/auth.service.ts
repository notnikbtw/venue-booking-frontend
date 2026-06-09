import axiosInstance from '@/api/axiosInstance';
import axios from 'axios';
import type { RegisterPayload, LoginPayload } from '@api/auth/auth.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/auth';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const authService = {
  register: (data: RegisterPayload) =>
    axios.post(`${API_URL}${SLICE_URL}/register`, data),

  login: (data: LoginPayload) =>
    axios.post(`${API_URL}${SLICE_URL}/login`, data),

  logout: () => axiosInstance.post(`${API_URL}${SLICE_URL}/logout`),

  refreshAccessToken: (refreshToken: string) =>
    axios.post(`${API_URL}${SLICE_URL}/refresh`, {
      refreshToken,
    }),
};
