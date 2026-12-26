import { z } from 'zod';
import {
  confirmPasswordSchema,
  emailSchema,
  nameSchema,
  passwordSchema,
  passwordsMatch,
  phoneSchema,
} from '@/schemas/fields.schema';

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});

export const registerSchema = z
  .object({
    username: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine(...passwordsMatch);
