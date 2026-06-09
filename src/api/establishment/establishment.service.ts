import axios from 'axios';
import axiosInstance from '@/api/axiosInstance';
import type {
  CreateEstablishmentPayload,
  GetNearbyEstablishmentsParams,
  GetAllEstablishmentsParams,
  UpdateEstablishmentPayload,
  AddFeaturePayload,
  RemoveFeaturePayload,
} from '@/api/establishment/establishment.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/establishment';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const establishmentService = {
  createEstablishment: (data: CreateEstablishmentPayload) => {
    const body = new FormData();
    Object.entries(data).forEach(([keyframes, value]) => {
      if (value == undefined || value === null) return;

      if (keyframes === 'photos' && Array.isArray(value)) {
        value.forEach((photo: File) => body.append('photos', photo));
      } else if (value instanceof File) {
        body.append(keyframes, value);
      } else {
        body.append(keyframes, String(value));
      }
    });
    return axiosInstance.post(`${API_URL}${SLICE_URL}`, body);
  },

  getNearbyEstablishments: ({
    page = 1,
    take = 9,
    order = 'DESC',
    sortBy = 'weightedRating',
    search = '',
    lat,
    lng,
    radius,
  }: GetNearbyEstablishmentsParams) =>
    axiosInstance.get(`${API_URL}${SLICE_URL}/nearby`, {
      params: { page, take, order, sortBy, search, lat, lng, radius },
    }),

  getAllEstablishments: ({
    page = 1,
    take = 9,
    order = 'DESC',
    sortBy = 'weightedRating',
    search = '',
    minRating,
    typeId,
  }: GetAllEstablishmentsParams) =>
    axiosInstance.get(`${API_URL}${SLICE_URL}`, {
      params: {
        page,
        take,
        order,
        sortBy,
        ...(search && { search }),
        ...(minRating && { minRating }),
        ...(typeId && { typeId }),
      },
    }),

  getEstablishmentById: (id: number) =>
    axiosInstance.get(`${API_URL}${SLICE_URL}/${id}`),

  getEstablishmentByOwner: () => axiosInstance.get(`${API_URL}${SLICE_URL}/me`),

  updateEstablishment: ({ id, data }: UpdateEstablishmentPayload) => {
    const body = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value == undefined || value === null) return;

      if (key == 'photos' && Array.isArray(value)) {
        value.forEach((photo: File) => body.append('photos', photo));
      } else if (value instanceof File) {
        body.append(key, value);
      } else {
        body.append(key, String(value));
      }
    });
    return axiosInstance.patch(`${API_URL}${SLICE_URL}/${id}`, body);
  },

  deleteEstablishment: (id: number) =>
    axiosInstance.delete(`${API_URL}${SLICE_URL}/${id}`),

  getEstablishmentComments: (id: number) =>
    axios.get(`${API_URL}${SLICE_URL}/${id}/comments`),

  addFeatureToEstablishment: ({ id, featureId }: AddFeaturePayload) =>
    axiosInstance.post(`${API_URL}${SLICE_URL}/${id}/features/${featureId}`),

  removeFeatureFromEstablishment: ({ id, featureId }: RemoveFeaturePayload) =>
    axiosInstance.delete(`${API_URL}${SLICE_URL}/${id}/features/${featureId}`),
};
