import axiosInstance from '@/api/axiosInstance';
import type { UserType } from '@/types/user';
import type { PageType } from '@/types/pagination';
import type {
  GetAllUsersParams,
  UpdateCurrentUserPayload,
  UpdateUserByIdPayload,
  DeleteUserPayload,
} from '@/api/user/user.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/users';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const userService = {
  getCurrentUser: () =>
    axiosInstance.get<UserType>(`${API_URL}${SLICE_URL}/me`),

  getUserById: (id: number) =>
    axiosInstance.get<UserType>(`${API_URL}${SLICE_URL}/${id}`),

  getAllUsers: (params: GetAllUsersParams = {}) =>
    axiosInstance.get<PageType<UserType>>(`${API_URL}${SLICE_URL}`, { params }),

  updateCurrentUser: (data: UpdateCurrentUserPayload) =>
    axiosInstance.patch<UserType>(`${API_URL}${SLICE_URL}/me`, data),

  updateUserById: ({ id, data }: UpdateUserByIdPayload) =>
    axiosInstance.patch<UserType>(`${API_URL}${SLICE_URL}/${id}`, data),

  deleteUser: ({ id }: DeleteUserPayload) =>
    axiosInstance.delete<UserType>(`${API_URL}${SLICE_URL}/${id}`),
};
