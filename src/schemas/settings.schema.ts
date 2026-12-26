import { z } from 'zod';
import {
  confirmPasswordSchema,
  nameSchema,
  passwordSchema,
  passwordsMatch,
} from '@/schemas/fields.schema';

export const nameFormSchema = z.object({ name: nameSchema });

export type NameFormData = z.output<typeof nameFormSchema>;

export const passwordFormSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine(...passwordsMatch);

export type PasswordFormData = z.output<typeof passwordFormSchema>;

export const PHOTO_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];
export const PHOTO_MAX_MB = 5;

export const photoError = (file: File) => {
  if (!PHOTO_TYPES.includes(file.type))
    return 'Choose a JPG, PNG, GIF or WebP image.';
  if (file.size > PHOTO_MAX_MB * 1024 * 1024)
    return `Choose an image under ${PHOTO_MAX_MB} MB.`;
  return null;
};
