import axiosInstance from '@/api/axiosInstance';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/establishment';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const favoritesService = {
  addFavorite: (id: number) =>
    axiosInstance.post(`${API_URL}${SLICE_URL}/${id}/favorite`),

  removeFavorite: (id: number) =>
    axiosInstance.delete(`${API_URL}${SLICE_URL}/${id}/favorite`),

  getAllFavorites: () => axiosInstance.get(`${API_URL}${SLICE_URL}/favorites`),
};
