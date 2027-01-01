import { z } from 'zod';
import { CATEGORIES, ROLES } from './constants.js';

const text = (label, max) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email address'));

const currentPassword = z
  .string('Password is required')
  .min(1, 'Password is required');

// bcrypt ignores everything after 72 bytes.
const newPassword = z
  .string('Password is required')
  .min(8, 'Password must be at least 8 characters')
  .refine(
    value => Buffer.byteLength(value) <= 72,
    'Password must be at most 72 characters'
  );

const objectId = z
  .string('Course id is required')
  .regex(/^[a-f\d]{24}$/i, 'Course id is not valid');

export const registerSchema = z.object({
  name: text('Name', 80),
  email,
  password: newPassword,
  department: z.string().trim().max(100).optional(),
  isFaculty: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .default(false)
    .transform(value => value === true || value === 'true'),
});

export const addFacultySchema = z.object({
  name: text('Name', 80),
  email,
  password: newPassword,
});

export const loginSchema = z.object({ email, password: currentPassword });

export const linkTokenSchema = z.object({
  token: z.string('The link is not valid').min(1, 'The link is not valid'),
});

export const emailSchema = z.object({ email });

export const resetPasswordSchema = z.object({ password: newPassword });

export const changePasswordSchema = z.object({
  oldPassword: currentPassword,
  newPassword,
});

export const updateProfileSchema = z.object({ name: text('Name', 80), email });

export const playlistSchema = z.object({ id: objectId });

export const courseSchema = z.object({
  title: text('Title', 120),
  description: text('Description', 1000),
  category: z.enum(CATEGORIES, 'Please choose a category'),
});

export const lectureSchema = z.object({
  title: text('Title', 120),
  description: text('Description', 1000),
});

export const courseRequestSchema = z.object({
  name: text('Name', 80),
  email,
  course: text('Course', 2000),
});

export const roleSchema = z.object({
  role: z.enum([ROLES.user, ROLES.faculty], 'Role must be user or faculty'),
});

export const paymentSchema = z.object({
  razorpay_payment_id: text('Payment id', 100),
  razorpay_subscription_id: text('Subscription id', 100),
  razorpay_signature: text('Signature', 200),
});
