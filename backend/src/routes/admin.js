import { Router } from 'express';
import * as admin from '../controllers/admin.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { acceptImage, requireFile } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { addFacultySchema, roleSchema } from '../utils/schemas.js';

const requireAdmin = [requireAuth, requireRole(ROLES.admin)];

export const adminRoutes = Router();

adminRoutes.get(
  '/admin/stats',
  requireAuth,
  requireRole(ROLES.faculty, ROLES.admin),
  admin.getDashboardStats
);
adminRoutes.get('/admin/faculties', requireAdmin, admin.getFaculties);
adminRoutes.post(
  '/addFaculty',
  requireAdmin,
  acceptImage,
  requireFile('Please choose a picture'),
  validateBody(addFacultySchema),
  admin.addFaculty
);
adminRoutes
  .route('/admin/user/:id')
  .put(requireAdmin, validateBody(roleSchema), admin.updateUserRole)
  .delete(requireAdmin, admin.deleteUser);
