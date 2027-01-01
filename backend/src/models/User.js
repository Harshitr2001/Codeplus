import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { ROLES } from '../utils/constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    verified: { type: Boolean, default: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.user,
    },
    subscription: { id: String, status: String },
    department: String,
    avatar: { public_id: String, url: String },
    wantedTobeFaculty: { type: Boolean, default: false },
    playlist: [
      {
        _id: false,
        course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
      },
    ],
    // Raised on every password change, which ends all existing sessions.
    tokenVersion: { type: Number, default: 0 },
    pendingEmail: { type: String, lowercase: true },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpire: { type: Date, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpire: { type: Date, select: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.hasActiveSubscription = function hasActiveSubscription() {
  return this.subscription?.status === 'active';
};

export const User = mongoose.model('User', userSchema);
