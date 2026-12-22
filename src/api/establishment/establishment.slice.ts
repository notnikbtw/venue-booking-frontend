import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { EstablishmentType } from '@/types/establishment';
import type { PageType, PaginationType } from '@/types/pagination';
import { addFavorite, removeFavorite } from '@/api/favorites/favorites.actions';
import { createComment, deleteComment } from '@/api/comment/comment.actions';
import {
  createEstablishment,
  getNearbyEstablishments,
  getAllEstablishments,
  getEstablishmentById,
  getEstablishmentByOwner,
  updateEstablishment,
  deleteEstablishment,
  addFeatureToEstablishment,
  removeFeatureFromEstablishment,
} from '@/api/establishment/establishment.actions';

interface EstablishmentState {
  establishments: EstablishmentType[];
  selectedEstablishment: EstablishmentType | null;
  loading: boolean;
  error: string | null;
  meta: PaginationType | null;
}

const initialState: EstablishmentState = {
  establishments: [],
  selectedEstablishment: null,
  loading: false,
  error: null,
  meta: null,
};

const establishmentSlice = createSlice({
  name: 'establishment',
  initialState,
  reducers: {
    clearEstablishments(state) {
      state.establishments = [];
      state.error = null;
    },
    clearSelectedEstablishment(state) {
      state.selectedEstablishment = null;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(createComment.fulfilled, (state, action) => {
        const venue = state.selectedEstablishment;
        if (venue && venue.id === action.meta.arg.establishmentId)
          venue.comments = [action.payload, ...(venue.comments ?? [])];
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        const venue = state.selectedEstablishment;
        if (venue)
          venue.comments = venue.comments?.filter(
            comment => comment.id !== action.payload
          );
      })
      .addCase(createEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        createEstablishment.fulfilled,
        (state, action: PayloadAction<EstablishmentType>) => {
          state.loading = false;
          state.establishments.push(action.payload);
        }
      )
      .addCase(createEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getNearbyEstablishments.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getNearbyEstablishments.fulfilled, (state, action) => {
        state.loading = false;
        state.establishments = action.payload;
      })
      .addCase(getNearbyEstablishments.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getAllEstablishments.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllEstablishments.fulfilled,
        (state, action: PayloadAction<PageType<EstablishmentType>>) => {
          state.loading = false;
          state.establishments = action.payload.data;
          state.meta = action.payload.meta;
        }
      )
      .addCase(getAllEstablishments.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getEstablishmentById.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getEstablishmentById.fulfilled,
        (state, action: PayloadAction<EstablishmentType>) => {
          state.loading = false;
          state.selectedEstablishment = action.payload;
        }
      )
      .addCase(getEstablishmentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getEstablishmentByOwner.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEstablishmentByOwner.fulfilled, (state, action) => {
        state.loading = false;
        state.establishments = action.payload;
      })
      .addCase(getEstablishmentByOwner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(
        updateEstablishment.fulfilled,
        (state, action: PayloadAction<EstablishmentType>) => {
          state.loading = false;

          const index = state.establishments.findIndex(
            est => est.id === action.payload.id
          );

          if (index !== -1) {
            state.establishments[index] = action.payload;
          }

          if (state.selectedEstablishment?.id === action.payload.id) {
            state.selectedEstablishment = action.payload;
          }
        }
      )
      .addCase(updateEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(deleteEstablishment.pending, state => {
        state.error = null;
        state.loading = true;
      })
      .addCase(
        deleteEstablishment.fulfilled,
        (state, action: PayloadAction<number>) => {
          state.loading = false;
          state.establishments = state.establishments.filter(
            establishment => establishment.id !== action.payload
          );

          if (state.selectedEstablishment?.id === action.payload) {
            state.selectedEstablishment = null;
          }
        }
      )
      .addCase(deleteEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(addFeatureToEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addFeatureToEstablishment.fulfilled, (state, action) => {
        state.loading = false;
        if (state.selectedEstablishment?.id === action.payload.id) {
          state.selectedEstablishment.features.push(action.payload.feature);
        }

        const index = state.establishments.findIndex(
          est => est.id === action.payload.id
        );
        if (index !== -1) {
          state.loading = false;
          state.establishments[index].features.push(action.payload.feature);
        }
      })
      .addCase(addFeatureToEstablishment.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      .addCase(removeFeatureFromEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFeatureFromEstablishment.fulfilled, (state, action) => {
        state.loading = false;

        if (state.selectedEstablishment?.id === action.payload.id) {
          state.selectedEstablishment.features =
            state.selectedEstablishment.features.filter(
              feature => feature.id !== action.payload.featureId
            );
        }

        const index = state.establishments.findIndex(
          est => est.id === action.payload.id
        );
        if (index !== -1) {
          state.establishments[index].features = state.establishments[
            index
          ].features.filter(feature => feature.id !== action.payload.featureId);
        }
      })
      .addCase(removeFeatureFromEstablishment.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      .addCase(addFavorite.fulfilled, (state, action) => {
        const id = action.meta.arg;

        const est = state.establishments.find(e => e.id === id);
        if (est) est.isFavorite = true;

        if (state.selectedEstablishment?.id === id) {
          state.selectedEstablishment.isFavorite = true;
        }
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        const establishmentId = action.meta.arg;

        const est = state.establishments.find(e => e.id === establishmentId);
        if (est) {
          est.isFavorite = false;
        }

        if (state.selectedEstablishment?.id === establishmentId) {
          state.selectedEstablishment.isFavorite = false;
        }
      });
  },
});

export const { clearEstablishments, clearSelectedEstablishment } =
  establishmentSlice.actions;
export default establishmentSlice.reducer;
