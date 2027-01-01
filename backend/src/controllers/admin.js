import { deleteAccount } from '../services/accounts.js';
import { getDashboard } from '../services/stats.js';
import { removeImage, saveImage } from '../services/storage.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';
import { serializeUser } from '../utils/serializers.js';

const findManageableUser = async id => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === ROLES.admin) {
    throw new ApiError(403, 'Admin accounts cannot be changed here');
  }
  return user;
};

export const getDashboardStats = async (req, res) => {
  res.json({ success: true, ...(await getDashboard()) });
};

export const getFaculties = async (req, res) => {
  const users = await User.find({
    verified: true,
    role: { $ne: ROLES.admin },
    $or: [{ wantedTobeFaculty: true }, { role: ROLES.faculty }],
  }).sort({ createdAt: -1 });

  res.json({ success: true, users: users.map(serializeUser) });
};

export const addFaculty = async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const avatar = await saveImage(req.file);
  try {
    await User.create({
      name,
      email,
      password,
      avatar,
      role: ROLES.faculty,
      verified: true,
    });
  } catch (error) {
    await removeImage(avatar);
    throw error;
  }

  res.status(201).json({
    success: true,
    message: 'Faculty added. They can log in and create courses now.',
  });
};

export const updateUserRole = async (req, res) => {
  const user = await findManageableUser(req.params.id);
  user.role = req.body.role;
  await user.save();

  res.json({ success: true, message: `${user.name} is now ${user.role}` });
};

export const deleteUser = async (req, res) => {
  const user = await findManageableUser(req.params.id);
  await deleteAccount(user);
  res.json({ success: true, message: 'User deleted' });
};
