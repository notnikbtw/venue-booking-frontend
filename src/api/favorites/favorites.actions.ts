import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage } from '@api/getErrorMessage';
import { favoritesService } from '@/api/favorites/favorites.service';

export const addFavorite = createAsyncThunk(
  'favorite/add',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await favoritesService.addFavorite(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const removeFavorite = createAsyncThunk(
  'favorite/remove',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await favoritesService.removeFavorite(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const getAllFavorites = createAsyncThunk(
  'favorite/get',
  async (_, { rejectWithValue }) => {
    try {
      const response = await favoritesService.getAllFavorites();
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
