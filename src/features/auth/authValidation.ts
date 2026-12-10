import { z } from 'zod';

/**
 * Shared Zod validation rules for authentication forms.
 * Rules are defined once here and reused across Login and Register screens.
 */

const emailField = z
  .string()
  .trim()
  .min(1, 'Email is required.')
  .pipe(z.email({ error: 'Please enter a valid email address.' }));

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(80, 'Full name must be 80 characters or fewer.'),
    email: emailField,
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters.')
      .max(128, 'Password is too long.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
