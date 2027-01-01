import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';

const backendDir = path.resolve(import.meta.dirname, '..');

// Tests set their own values, so a developer's real keys can never be picked up by a test run.
if (process.env.NODE_ENV !== 'test') {
  try {
    process.loadEnvFile(path.join(backendDir, '.env'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform(value => value || undefined);

const envSchema = z.object({
  // Unset means production, so the local-only shortcuts are off unless asked for.
  NODE_ENV: z.enum(['development', 'test', 'production']).default('production'),
  PORT: z.coerce.number().int().positive().default(4111),
  DB_URL: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must be a MongoDB URL'),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  FRONTEND_URL: z.url().transform(url => url.replace(/\/+$/, '')),
  MY_MAIL: optionalText,
  SMTP_EMAIL: optionalText,
  SMTP_PASSWORD: optionalText,
  CLOUDINARY_CLOUD_NAME: optionalText,
  CLOUDINARY_API_KEY: optionalText,
  CLOUDINARY_API_SECRET: optionalText,
  RAZORPAY_API_KEY: optionalText,
  RAZORPAY_API_SECRET: optionalText,
  PLAN_ID: optionalText,
  REFUND_DAYS: z.coerce.number().nonnegative().default(7),
});

const serviceKeys = {
  Email: ['SMTP_EMAIL', 'SMTP_PASSWORD', 'MY_MAIL'],
  Cloudinary: [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ],
  Razorpay: ['RAZORPAY_API_KEY', 'RAZORPAY_API_SECRET', 'PLAN_ID'],
};

export const loadConfig = source => {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(
      `Invalid environment settings:\n${z.prettifyError(parsed.error)}`
    );
  }

  const env = parsed.data;
  const isProduction = env.NODE_ENV === 'production';

  const isConfigured = service => {
    const keys = serviceKeys[service];
    const missing = keys.filter(key => !env[key]);
    if (missing.length === 0) return true;
    if (isProduction || missing.length < keys.length) {
      throw new Error(`${service} is missing ${missing.join(', ')}`);
    }
    return false;
  };

  return {
    env: env.NODE_ENV,
    isProduction,
    port: env.PORT,
    databaseUrl: env.DB_URL,
    jwtSecret: env.JWT_SECRET,
    frontendUrl: env.FRONTEND_URL,
    mail: {
      mode: isConfigured('Email') ? 'smtp' : 'console',
      user: env.SMTP_EMAIL,
      password: env.SMTP_PASSWORD,
      requestsTo: env.MY_MAIL ?? 'course-requests@codeplus.test',
    },
    storage: {
      mode: isConfigured('Cloudinary') ? 'cloudinary' : 'local',
      directory:
        env.NODE_ENV === 'test'
          ? path.join(os.tmpdir(), 'codeplus-test-uploads')
          : path.join(backendDir, 'uploads'),
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
    },
    payments: {
      mode: isConfigured('Razorpay') ? 'razorpay' : 'test',
      keyId: env.RAZORPAY_API_KEY,
      keySecret: env.RAZORPAY_API_SECRET,
      planId: env.PLAN_ID,
      refundDays: env.REFUND_DAYS,
    },
  };
};

export const config = loadConfig(process.env);
