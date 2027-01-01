import { Course } from '../models/Course.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeProfile } from '../utils/serializers.js';
import { createLinkToken, signSessionToken } from '../utils/tokens.js';
import { sendVerificationEmail } from './mail.js';
import { removeImage } from './storage.js';

const VERIFICATION_LIFETIME = 24 * 60 * 60 * 1000;

export const loadProfile = async user => {
  await user.populate('playlist.course', 'title poster');
  return serializeProfile(user);
};

export const createSession = async user => ({
  token: signSessionToken(user),
  user: await loadProfile(user),
});

export const startEmailVerification = async (user, email) => {
  const { token, hash } = createLinkToken();
  user.emailVerificationToken = hash;
  user.emailVerificationExpire = new Date(Date.now() + VERIFICATION_LIFETIME);
  await user.save();
  await sendVerificationEmail(email, token);
};

export const deleteAccount = async user => {
  if (user.hasActiveSubscription()) {
    throw new ApiError(
      409,
      'Cancel the active subscription before deleting this account'
    );
  }
  if (await Course.exists({ createdBy: user._id })) {
    throw new ApiError(
      409,
      'Delete the courses of this account before deleting it'
    );
  }

  await user.deleteOne();
  await removeImage(user.avatar);
};
