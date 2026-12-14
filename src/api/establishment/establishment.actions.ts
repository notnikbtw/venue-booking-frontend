import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage } from '@api/getErrorMessage';
import type { EstablishmentType } from '@/types/establishment';
import { establishmentService } from '@/api/establishment/establishment.service';
import type {
  CreateEstablishmentPayload,
  GetNearbyEstablishmentsParams,
  GetAllEstablishmentsParams,
  UpdateEstablishmentPayload,
  AddFeaturePayload,
  RemoveFeaturePayload,
} from '@/api/establishment/establishment.type';

export const createEstablishment = createAsyncThunk(
  'establishment/create',
  async (data: CreateEstablishmentPayload, { rejectWithValue }) => {
    try {
      const response = await establishmentService.createEstablishment(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const getNearbyEstablishments = createAsyncThunk(
  'establishment/nearby',
  async (params: GetNearbyEstablishmentsParams, { rejectWithValue }) => {
    try {
      const response =
        await establishmentService.getNearbyEstablishments(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const getAllEstablishments = createAsyncThunk(
  'establishment/getAll',
  async (params: GetAllEstablishmentsParams, { rejectWithValue }) => {
    try {
      const response = await establishmentService.getAllEstablishments(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const getEstablishmentById = createAsyncThunk(
  'establishment/id',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await establishmentService.getEstablishmentById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const getEstablishmentByOwner = createAsyncThunk<
  EstablishmentType[],
  void,
  { rejectValue: string }
>('establishment/owner', async (_, { rejectWithValue }) => {
  try {
    const response = await establishmentService.getEstablishmentByOwner();
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateEstablishment = createAsyncThunk(
  'establishment/update',
  async (payload: UpdateEstablishmentPayload, { rejectWithValue }) => {
    try {
      const response = await establishmentService.updateEstablishment(payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteEstablishment = createAsyncThunk(
  'establishment/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await establishmentService.deleteEstablishment(id);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const getEstablishmentComments = createAsyncThunk(
  'establishment/getComments',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await establishmentService.getEstablishmentComments(id);
      return { id, comments: response.data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const addFeatureToEstablishment = createAsyncThunk(
  'establishment/addFeature',
  async (payload: AddFeaturePayload, { rejectWithValue }) => {
    try {
      const response =
        await establishmentService.addFeatureToEstablishment(payload);
      return { id: payload.id, feature: response.data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const removeFeatureFromEstablishment = createAsyncThunk(
  'establishment/removeFeature',
  async (payload: RemoveFeaturePayload, { rejectWithValue }) => {
    try {
      await establishmentService.removeFeatureFromEstablishment(payload);
      return { id: payload.id, featureId: payload.featureId };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
