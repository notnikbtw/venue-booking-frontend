import { createAsyncThunk } from '@reduxjs/toolkit';
import { favoritesService } from '@/api/favorites/favorites.service';

export const addFavorite = createAsyncThunk(
  'favorite/add',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await favoritesService.addFavorite(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const removeFavorite = createAsyncThunk(
  'favorite/remove',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await favoritesService.removeFavorite(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const getAllFavorites = createAsyncThunk(
  'favorite/get',
  async (_, { rejectWithValue }) => {
    try {
      const response = await favoritesService.getAllFavorites();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data);
    }
  }
);
