export type CreateEstablishmentPayload = {
  name: string;
  description: string;
  totalSeats: number;
  typeId: number;
  coverPhoto: File | null;
  photos: File[];
  city: string;
  street: string;
  building: string;
  zipCode: string;
};

export type GetNearbyEstablishmentsParams = {
  page?: number;
  take?: number;
  order?: 'ASC' | 'DESC';
  sortBy?: string;
  search?: string;
  lat: number;
  lng: number;
  radius: number;
};

export type GetAllEstablishmentsParams = {
  page?: number;
  take?: number;
  search?: string;
  order?: 'ASC' | 'DESC';
  sortBy?: 'avgRating' | 'commentsCount' | 'weightedRating';
  minRating?: number;
  typeId?: number;
};

export type UpdateEstablishmentPayload = {
  id: number;
  data: {
    name?: string;
    address?: string;
    description?: string;
    totalSeats?: number;
    typeId?: number;
    coverPhoto?: File | null;
    photos?: File[];
    city?: string;
    street?: string;
    building?: string;
    zipCode?: string;
  };
};

export type AddFeaturePayload = {
  id: number;
  featureId: number;
};

export type RemoveFeaturePayload = {
  id: number;
  featureId: number;
};
