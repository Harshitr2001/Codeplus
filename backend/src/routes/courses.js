import { Router } from 'express';
import * as courses from '../controllers/courses.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { acceptImage, acceptVideo, requireFile } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { courseSchema, lectureSchema } from '../utils/schemas.js';

const requireStaff = [requireAuth, requireRole(ROLES.faculty, ROLES.admin)];

export const courseRoutes = Router();

courseRoutes.get('/courses', courses.getAllCourses);
courseRoutes.get('/getAdminCourses', requireStaff, courses.getManagedCourses);
courseRoutes.post(
  '/createcourse',
  requireStaff,
  acceptImage,
  requireFile('Please choose a poster'),
  validateBody(courseSchema),
  courses.createCourse
);

courseRoutes
  .route('/course/:id')
  .get(requireAuth, courses.getCourseLectures)
  .post(
    requireStaff,
    acceptVideo,
    requireFile('Please choose a video'),
    validateBody(lectureSchema),
    courses.addLecture
  )
  .delete(requireStaff, courses.deleteCourse);

courseRoutes.get(
  '/course/:courseId/lecture/:lectureId/video',
  courses.streamLocalVideo
);
courseRoutes.delete('/lecture', requireStaff, courses.deleteLecture);
