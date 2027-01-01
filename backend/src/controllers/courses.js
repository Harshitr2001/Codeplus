import {
  getVideoUrl,
  localPrivateDirectory,
  removeImage,
  removeVideo,
  saveImage,
  saveVideo,
} from '../services/storage.js';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';
import { verifyVideoToken } from '../utils/tokens.js';

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const canManage = (user, course) =>
  user.role === ROLES.admin ||
  (user.role === ROLES.faculty && user._id.equals(course.createdBy));

const canWatch = (user, course) =>
  user.hasActiveSubscription() || canManage(user, course);

const findCourse = async id => {
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, 'Course not found');
  return course;
};

const findManagedCourse = async (user, id) => {
  const course = await findCourse(id);
  if (!canManage(user, course)) {
    throw new ApiError(403, 'You can only manage your own courses');
  }
  return course;
};

const listCourses = filter =>
  Course.find(filter)
    .select('-lectures')
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 })
    .lean();

export const getAllCourses = async (req, res) => {
  const { keyword, category } = req.query;
  const filter = {};
  if (keyword) {
    filter.title = { $regex: escapeRegExp(String(keyword)), $options: 'i' };
  }
  if (category) filter.category = String(category);

  res.json({ success: true, courses: await listCourses(filter) });
};

export const getManagedCourses = async (req, res) => {
  const filter =
    req.user.role === ROLES.admin ? {} : { createdBy: req.user._id };
  res.json({ success: true, courses: await listCourses(filter) });
};

export const createCourse = async (req, res) => {
  const poster = await saveImage(req.file);
  await Course.create({ ...req.body, poster, createdBy: req.user._id });

  res.status(201).json({
    success: true,
    message: 'Course created. You can add lectures now.',
  });
};

export const deleteCourse = async (req, res) => {
  const course = await findManagedCourse(req.user, req.params.id);

  await course.deleteOne();
  await User.updateMany(
    { 'playlist.course': course._id },
    { $pull: { playlist: { course: course._id } } }
  );
  await removeImage(course.poster);
  await Promise.all(course.lectures.map(({ video }) => removeVideo(video)));

  res.json({ success: true, message: 'Course deleted' });
};

export const getCourseLectures = async (req, res) => {
  const course = await findCourse(req.params.id);
  if (!canWatch(req.user, course)) {
    throw new ApiError(403, 'Subscribe to watch this course');
  }

  // Revenue is based on views, so staff opening a course does not count.
  if (req.user.role === ROLES.user) {
    await Course.updateOne({ _id: course._id }, { $inc: { views: 1 } });
  }

  res.json({
    success: true,
    title: course.title,
    lectures: course.lectures.map(lecture => ({
      _id: lecture._id,
      title: lecture.title,
      description: lecture.description,
      video: { url: getVideoUrl(course, lecture, req.user) },
    })),
  });
};

/**
 * Plays a locally stored video. A <video> element cannot send an Authorization header, so the
 * address carries a short-lived token, and access is checked again on every request.
 */
export const streamLocalVideo = async (req, res) => {
  const { courseId, lectureId } = req.params;
  const access = verifyVideoToken(String(req.query.token));
  if (!access || access.lecture !== lectureId) {
    throw new ApiError(403, 'This video link is invalid or has expired');
  }

  const [user, course] = await Promise.all([
    User.findById(access.id),
    findCourse(courseId),
  ]);
  if (!user || !canWatch(user, course)) {
    throw new ApiError(403, 'Subscribe to watch this course');
  }

  const lecture = course.lectures.id(lectureId);
  if (lecture?.video.delivery !== 'local') {
    throw new ApiError(404, 'Video not found');
  }

  res.sendFile(lecture.video.public_id, {
    root: localPrivateDirectory,
    cacheControl: false,
    headers: { 'Cache-Control': 'private, no-store' },
  });
};

export const addLecture = async (req, res) => {
  const course = await findManagedCourse(req.user, req.params.id);

  course.lectures.push({ ...req.body, video: await saveVideo(req.file) });
  course.numOfVideos = course.lectures.length;
  await course.save();

  res.status(201).json({ success: true, message: 'Lecture added' });
};

export const deleteLecture = async (req, res) => {
  const course = await findManagedCourse(req.user, req.query.courseId);
  const lecture = course.lectures.id(req.query.lectureId);
  if (!lecture) throw new ApiError(404, 'Lecture not found');

  lecture.deleteOne();
  course.numOfVideos = course.lectures.length;
  await course.save();
  await removeVideo(lecture.video);

  res.json({ success: true, message: 'Lecture deleted' });
};
