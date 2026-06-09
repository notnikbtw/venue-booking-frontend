import { createAsyncThunk } from '@reduxjs/toolkit';
import type { EstablishmentType } from '@/types/establishment';
import { establishmentTypeService } from '@/api/establishmentType/establishmentType.service';

export const getAllEstablishmentTypes = createAsyncThunk<
  EstablishmentType[],
  void,
  { rejectValue: string }
>('establishmentType/getAll', async (_, { rejectWithValue }) => {
  try {
    const response = await establishmentTypeService.getAllEstablishmentTypes();
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || 'Failed to fetch establishment types'
    );
  }
});
