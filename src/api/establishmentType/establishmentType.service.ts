import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/establishment-type';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const establishmentTypeService = {
  getAllEstablishmentTypes: () => axios.get(`${API_URL}${SLICE_URL}`),
};
