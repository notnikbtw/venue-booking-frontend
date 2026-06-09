import { createSlice } from '@reduxjs/toolkit';
import type { UserType } from '@/types/user';
import {
  getEstablishmentModerators,
  addEstablishmentModerator,
  removeEstablishmentModerator,
} from '@/api/moderator/moderator.actions';

interface ModeratorState {
  moderators: UserType[];
  moderatorsLoading: boolean;
  error: string | null;
}

const initialState: ModeratorState = {
  moderators: [],
  moderatorsLoading: false,
  error: null,
};

const moderatorsSlice = createSlice({
  name: 'moderators',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(getEstablishmentModerators.pending, state => {
        state.moderatorsLoading = true;
        state.error = null;
      })
      .addCase(getEstablishmentModerators.fulfilled, (state, action) => {
        state.moderatorsLoading = false;
        state.moderators = action.payload;
      })
      .addCase(getEstablishmentModerators.rejected, (state, action) => {
        state.moderatorsLoading = false;
        state.error = action.payload as string;
      })

      .addCase(addEstablishmentModerator.pending, state => {
        state.moderatorsLoading = true;
        state.error = null;
      })
      .addCase(addEstablishmentModerator.fulfilled, (state, action) => {
        state.moderatorsLoading = false;
        state.moderators = action.payload.moderators ?? state.moderators;
      })
      .addCase(addEstablishmentModerator.rejected, (state, action) => {
        state.moderatorsLoading = false;
        state.error = action.payload as string;
      })

      .addCase(removeEstablishmentModerator.pending, state => {
        state.moderatorsLoading = true;
        state.error = null;
      })
      .addCase(removeEstablishmentModerator.fulfilled, (state, action) => {
        state.moderatorsLoading = false;
        state.moderators = action.payload;
      })
      .addCase(removeEstablishmentModerator.rejected, (state, action) => {
        state.moderatorsLoading = false;
        state.error = action.payload as string;
        state.moderators = state.moderators.filter(
          mod => mod.id !== action.meta.arg.userId
        );
      });
  },
});

export default moderatorsSlice.reducer;
