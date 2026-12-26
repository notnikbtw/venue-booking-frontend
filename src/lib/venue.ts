import type { CommentType, EstablishmentType } from '@/types/establishment';

export const getVenueRating = (venue: EstablishmentType) =>
  Number(venue.avgRating ?? venue.rating) || 0;

export const summarizeReviews = (comments: CommentType[] = []) => {
  const counts = [0, 0, 0, 0, 0];
  comments.forEach(comment => {
    const rating = Math.round(Number(comment.rating));
    if (rating >= 1 && rating <= 5) counts[rating - 1] += 1;
  });
  const total = counts.reduce((sum, count) => sum + count, 0);
  const average = total
    ? counts.reduce((sum, count, i) => sum + count * (i + 1), 0) / total
    : 0;
  return { total, average, counts };
};
