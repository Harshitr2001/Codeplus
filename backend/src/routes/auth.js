import { Router } from 'express';
import * as auth from '../controllers/auth.js';
import { sensitiveLimit } from '../middleware/rateLimit.js';
import { acceptImage } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import * as schemas from '../utils/schemas.js';

export const authRoutes = Router();

authRoutes.post(
  '/register',
  sensitiveLimit,
  acceptImage,
  validateBody(schemas.registerSchema),
  auth.register
);
authRoutes.post(
  '/verifyEmail',
  sensitiveLimit,
  validateBody(schemas.linkTokenSchema),
  auth.verifyEmail
);
authRoutes.post(
  '/login',
  sensitiveLimit,
  validateBody(schemas.loginSchema),
  auth.login
);
authRoutes.post(
  '/forgetpassword',
  sensitiveLimit,
  validateBody(schemas.emailSchema),
  auth.forgetPassword
);
authRoutes.put(
  '/resetpassword/:token',
  sensitiveLimit,
  validateBody(schemas.resetPasswordSchema),
  auth.resetPassword
);
