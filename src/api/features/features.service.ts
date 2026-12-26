import axios from 'axios';
import type { FeatureType } from '@/types/establishment';

const API_URL = import.meta.env.VITE_API_URL;

export const featuresService = {
  getAll: () => axios.get<FeatureType[]>(`${API_URL}/features`),
};
