import axios from 'axios';
import axiosInstance from '@/api/axiosInstance';
import type {
  AddModeratorPayload,
  RemoveModeratorPayload,
} from '@/api/moderator/moderator.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/establishment';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const moderatorService = {
  getEstablishmentModerators: (establishmentId: number) =>
    axios.get(`${API_URL}${SLICE_URL}/${establishmentId}/moderators`),

  addEstablishmentModerator: ({
    establishmentId,
    userId,
  }: AddModeratorPayload) =>
    axiosInstance.post(
      `${API_URL}${SLICE_URL}/${establishmentId}/moderators/${userId}`
    ),

  removeEstablishmentModerator: ({
    establishmentId,
    userId,
  }: RemoveModeratorPayload) =>
    axiosInstance.delete(
      `${API_URL}${SLICE_URL}/${establishmentId}/moderators/${userId}`
    ),
};
