import type { UserType } from '@/types/user';

export type EstablishmentType = {
  id: number;
  name: string;
  description: string;
  totalSeats: number;
  rating: number;
  avgRating?: number;
  coverPhoto: string | null;
  createdAt: string;
  photos: string[] | null;
  type: VenueType | null;
  address: string;
  locationDetails?: LocationDetails | null;
  workingHours?: string;
  features: FeatureType[];
  commentsCount: number;
  comments: CommentType[];
  ownerId: number;
  isFavorite: boolean;
  lat?: number | null;
  lng?: number | null;
  /** Ids of the venue's moderators */
  moderators?: number[];
};

export type LocationDetails = {
  city?: string;
  street?: string;
  building?: string;
  zipCode?: string;
  lat?: number;
  lng?: number;
};

export type FeatureType = {
  id: number;
  name: string;
  image: string | null;
};

export type VenueType = {
  id: number;
  name: string;
};

export type CommentType = {
  id: number;
  text: string;
  rating: number;
  createdAt: string;
  establishmentId: number;
  user: UserType;
};

export type CreateEstablishmentType = {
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

export type UpdateEstablishmentType = {
  name: string;
  description: string;
  totalSeats: number;
  typeId: number;
  coverPhoto: File | null;
  photos: File[];
  city?: string;
  street?: string;
  building?: string;
  zipCode?: string;
};
