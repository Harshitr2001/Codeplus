import { createSession, startEmailVerification } from '../services/accounts.js';
import { sendPasswordResetEmail } from '../services/mail.js';
import { removeImage, saveImage } from '../services/storage.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { createLinkToken, hashToken } from '../utils/tokens.js';

const RESET_LIFETIME = 15 * 60 * 1000;

export const register = async (req, res) => {
  const { name, email, password, department, isFaculty } = req.body;

  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const avatar = req.file && (await saveImage(req.file));
  const user = new User({
    name,
    email,
    password,
    department,
    wantedTobeFaculty: isFaculty,
    avatar,
  });

  try {
    await user.save();
  } catch (error) {
    await removeImage(avatar);
    throw error;
  }
  await startEmailVerification(user, email);

  res.status(201).json({
    success: true,
    message: 'Account created. Open the link in your email to verify it.',
  });
};

export const verifyEmail = async (req, res) => {
  const user = await User.findOne({
    emailVerificationToken: hashToken(req.body.token),
    emailVerificationExpire: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, 'This verification link is invalid or has expired');
  }

  if (user.pendingEmail) {
    user.email = user.pendingEmail;
    user.pendingEmail = undefined;
  }
  user.verified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save();

  res.json({ success: true, message: 'Email verified successfully' });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  if (!user.verified) {
    await startEmailVerification(user, user.email);
    throw new ApiError(
      403,
      'Your email is not verified yet. We have sent you a new link.'
    );
  }

  res.json({
    success: true,
    message: `Welcome back, ${user.name}`,
    ...(await createSession(user)),
  });
};

export const forgetPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const { token, hash } = createLinkToken();
    user.resetPasswordToken = hash;
    user.resetPasswordExpire = new Date(Date.now() + RESET_LIFETIME);
    await user.save();
    await sendPasswordResetEmail(user.email, token);
  }

  // The same answer either way, so this form does not reveal who has an account.
  res.json({
    success: true,
    message: 'If that email has an account, a reset link is on its way.',
  });
};

export const resetPassword = async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.params.token),
    resetPasswordExpire: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired');
  }

  user.password = req.body.password;
  user.tokenVersion += 1;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  // Opening the link proves that the address belongs to the user.
  user.verified = true;
  await user.save();

  res.json({ success: true, message: 'Password changed. Please log in.' });
};
