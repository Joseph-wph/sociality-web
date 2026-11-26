import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    username: z
      .string()
      .regex(/^[a-zA-Z0-9_]{3,24}$/, 'Username must be 3-24 alphanumeric characters'),
    phone: z.string().min(8, 'Valid phone number is required'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Confirm password does not match',
    path: ['confirmPassword'],
  });

export const editProfileSchema = z.object({
  name: z.string().min(2, 'Name is required (min 2 characters)'),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_]{3,24}$/, 'Username must be 3-24 alphanumeric characters'),
  phone: z.string().min(8, 'Phone number must be at least 8 digits').or(z.literal('')),
  bio: z.string().max(200, 'Bio cannot exceed 200 characters').optional(),
});
