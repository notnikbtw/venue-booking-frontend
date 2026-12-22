import { z } from 'zod';

export const REVIEW_MAX_LENGTH = 600;

export const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Choose a rating.').max(5),
  text: z
    .string()
    .trim()
    .min(1, 'Write a few words about your visit.')
    .min(3, 'Write at least 3 characters.')
    .max(REVIEW_MAX_LENGTH, `Use ${REVIEW_MAX_LENGTH} characters or fewer.`),
});

export type ReviewFormData = z.output<typeof reviewSchema>;
