import {
  createSession,
  deleteAccount,
  loadProfile,
  startEmailVerification,
} from '../services/accounts.js';
import { sendCourseRequestEmail } from '../services/mail.js';
import { removeImage, saveImage } from '../services/storage.js';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export const getMyProfile = async (req, res) => {
  res.json({ success: true, user: await loadProfile(req.user) });
};

export const updateProfile = async (req, res) => {
  const { name, email } = req.body;
  const { user } = req;
  user.name = name;

  if (email === user.email) {
    user.pendingEmail = undefined;
    await user.save();
    return res.json({ success: true, message: 'Profile updated' });
  }

  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  // The new address takes effect once its owner opens the link.
  user.pendingEmail = email;
  await startEmailVerification(user, email);
  res.json({
    success: true,
    message: `Profile updated. Open the link sent to ${email} to confirm the new address.`,
  });
};

export const updateProfilePicture = async (req, res) => {
  const previous = req.user.avatar?.toObject?.() ?? req.user.avatar;
  req.user.avatar = await saveImage(req.file);
  await req.user.save();
  await removeImage(previous);

  res.json({ success: true, message: 'Profile picture updated' });
};

export const changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(oldPassword))) {
    throw new ApiError(400, 'The old password is incorrect');
  }

  user.password = newPassword;
  user.tokenVersion += 1;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed. Other devices have been logged out.',
    ...(await createSession(user)),
  });
};

export const deleteMyProfile = async (req, res) => {
  await deleteAccount(req.user);
  res.json({ success: true, message: 'Your account has been deleted' });
};

export const addToPlaylist = async (req, res) => {
  const { id } = req.body;
  if (!(await Course.exists({ _id: id }))) {
    throw new ApiError(404, 'Course not found');
  }

  const result = await User.updateOne(
    { _id: req.user._id, 'playlist.course': { $ne: id } },
    { $push: { playlist: { course: id } } }
  );
  if (result.modifiedCount === 0) {
    throw new ApiError(409, 'This course is already in your playlist');
  }

  res.json({ success: true, message: 'Added to playlist' });
};

export const removeFromPlaylist = async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $pull: { playlist: { course: String(req.query.id) } } }
  );
  res.json({ success: true, message: 'Removed from playlist' });
};

export const requestCourse = async (req, res) => {
  await sendCourseRequestEmail(req.body);
  res.json({ success: true, message: 'Your request has been sent' });
};
