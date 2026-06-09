import { createSlice } from '@reduxjs/toolkit';
import type { EstablishmentType } from '@/types/establishment';
import { getAllEstablishmentTypes } from '@/api/establishmentType/establishmentType.actions';

interface EstablishmentTypeState {
  establishmentType: EstablishmentType[];
  loading: boolean;
  error: string | null;
}

const initialState: EstablishmentTypeState = {
  establishmentType: [],
  loading: false,
  error: null,
};

const establishmentTypeSlice = createSlice({
  name: 'establishmentType',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(getAllEstablishmentTypes.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllEstablishmentTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.establishmentType = action.payload;
      })
      .addCase(getAllEstablishmentTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export default establishmentTypeSlice.reducer;
