import { z } from 'zod';

export const PASSWORD_RULES = [
  {
    label: 'At least 8 characters',
    test: (value: string) => value.length >= 8,
  },
  { label: 'A number', test: (value: string) => /\d/.test(value) },
  {
    label: 'An uppercase letter',
    test: (value: string) => /[A-Z]/.test(value),
  },
] as const;

export const PASSWORD_RULES_ATTRIBUTE =
  'minlength: 8; maxlength: 64; required: upper; required: digit; allowed: lower, upper, digit, special;';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email.')
  .pipe(z.email('Enter an email like name@example.com.'));

export const passwordSchema = z
  .string()
  .min(1, 'Enter a password.')
  .max(64, 'Use 64 characters or fewer.')
  .refine(value => !/\s/.test(value), 'Remove the spaces.')
  .superRefine((value, ctx) => {
    const unmet = PASSWORD_RULES.filter(rule => !rule.test(value));
    if (value && unmet.length) {
      ctx.addIssue({
        code: 'custom',
        message: `Your password needs: ${unmet
          .map(rule => rule.label.toLowerCase())
          .join(', ')}.`,
      });
    }
  });

export const nameSchema = z
  .string()
  .trim()
  .min(1, 'Enter your name.')
  .min(2, 'Use at least 2 characters.')
  .max(50, 'Use 50 characters or fewer.')
  .regex(
    /^\p{L}[\p{L}\p{M}]*(?:[ '’ʼ.-]+[\p{L}\p{M}]+)*\.?$/u,
    'Use letters, spaces, hyphens or apostrophes.'
  );

export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Enter your phone number.')
  .transform(value => value.replace(/[\s().-]/g, ''))
  .pipe(
    z
      .string()
      .regex(
        /^\+[1-9]\d{7,14}$/,
        'Start with + and your country code, like +1 202 555 0143.'
      )
  );

export const confirmPasswordSchema = z.string().min(1, 'Repeat your password.');

type PasswordPair = { password: string; confirmPassword: string };

export const passwordsMatch: [
  (data: PasswordPair) => boolean,
  z.core.$ZodCustomParams,
] = [
  data => data.password === data.confirmPassword,
  {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
    when: ({ value }) => {
      const data = value as Partial<PasswordPair>;
      return Boolean(data.password) && Boolean(data.confirmPassword);
    },
  },
];
