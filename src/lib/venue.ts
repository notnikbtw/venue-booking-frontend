import type { EstablishmentType } from '@/types/establishment';

export const getVenueRating = (venue: EstablishmentType) =>
  Number(venue.avgRating ?? venue.rating) || 0;
