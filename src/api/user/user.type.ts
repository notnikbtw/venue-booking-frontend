import type { UserType } from '@/types/user';

export type GetAllUsersParams = {
  page?: number;
  take?: number;
  order?: 'ASC' | 'DESC';
  search?: string;
};

export type UpdateUserByIdPayload = {
  id: number;
  data: Partial<UserType>;
};

export type DeleteUserPayload = {
  id: number;
};

export type UpdateCurrentUserPayload =
  FormData | { name?: string; password?: string };
