import { Router } from 'express';
import * as profile from '../controllers/profile.js';
import { requireAuth } from '../middleware/auth.js';
import { sensitiveLimit } from '../middleware/rateLimit.js';
import { acceptImage, requireFile } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import * as schemas from '../utils/schemas.js';

export const profileRoutes = Router();

profileRoutes
  .route('/me')
  .get(requireAuth, profile.getMyProfile)
  .delete(requireAuth, profile.deleteMyProfile);
profileRoutes.put(
  '/updateprofile',
  requireAuth,
  sensitiveLimit,
  validateBody(schemas.updateProfileSchema),
  profile.updateProfile
);
profileRoutes.put(
  '/updateprofilepicture',
  requireAuth,
  acceptImage,
  requireFile('Please choose a picture'),
  profile.updateProfilePicture
);
profileRoutes.put(
  '/changepassword',
  requireAuth,
  sensitiveLimit,
  validateBody(schemas.changePasswordSchema),
  profile.changePassword
);
profileRoutes.post(
  '/addtoplaylist',
  requireAuth,
  validateBody(schemas.playlistSchema),
  profile.addToPlaylist
);
profileRoutes.delete(
  '/removefromplaylist',
  requireAuth,
  profile.removeFromPlaylist
);
profileRoutes.post(
  '/courserequest',
  sensitiveLimit,
  validateBody(schemas.courseRequestSchema),
  profile.requestCourse
);
