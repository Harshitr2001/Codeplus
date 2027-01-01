import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { config } from '../src/config.js';
import { connectDatabase, disconnectDatabase } from '../src/database.js';
import { Course } from '../src/models/Course.js';
import { Payment } from '../src/models/Payment.js';
import { Stats } from '../src/models/Stats.js';
import { User } from '../src/models/User.js';
import { recordSnapshot } from '../src/services/stats.js';
import { saveImage, saveVideo } from '../src/services/storage.js';
import { courses, DEMO_PASSWORD, monthlyTotals, users } from './data.js';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

const assertLocal = () => {
  const { hostname, pathname } = new URL(config.databaseUrl);
  const isLocalDatabase =
    LOCAL_HOSTS.includes(hostname) && /^\/codeplus\b/.test(pathname);

  if (
    config.env !== 'development' ||
    config.storage.mode !== 'local' ||
    !isLocalDatabase
  ) {
    throw new Error(
      'The seed replaces all data. It only runs with NODE_ENV=development, local uploads and a local "codeplus" database.'
    );
  }
};

const asset = name => ({
  path: path.join(import.meta.dirname, 'assets', name),
  extension: path.extname(name).slice(1),
});

const clearData = async () => {
  await Promise.all(
    [User, Course, Payment, Stats].map(model => model.deleteMany())
  );
  await fs.rm(config.storage.directory, { recursive: true, force: true });
};

const createUsers = async () => {
  const entries = await Promise.all(
    Object.entries(users).map(async ([key, user]) => [
      key,
      await User.create({ ...user, password: DEMO_PASSWORD, verified: true }),
    ])
  );
  return Object.fromEntries(entries);
};

const createCourses = async creators => {
  for (const { creator, poster, lectures, ...course } of courses) {
    await Course.create({
      ...course,
      createdBy: creators[creator]._id,
      poster: await saveImage(asset(poster)),
      numOfVideos: lectures.length,
      lectures: await Promise.all(
        lectures.map(async ([title, description]) => ({
          title,
          description,
          video: await saveVideo(asset('sample-lecture.mp4')),
        }))
      ),
    });
  }
};

const activateSubscription = async user => {
  const id = 'sub_test_seed';
  await Payment.create({
    user: user._id,
    razorpay_payment_id: 'pay_test_seed',
    razorpay_subscription_id: id,
    razorpay_signature: 'seeded',
  });
  user.subscription = { id, status: 'active' };
  const courseList = await Course.find().sort({ createdAt: -1 }).limit(2);
  user.playlist = courseList.map(course => ({ course: course._id }));
  await user.save();
};

const createHistory = async () => {
  const now = new Date();
  await Stats.create(
    monthlyTotals.map((totals, index) => {
      const date = new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth() - monthlyTotals.length + index,
          15
        )
      );
      return {
        ...totals,
        month: date.toISOString().slice(0, 7),
        createdAt: date,
      };
    })
  );
  await recordSnapshot();
};

assertLocal();
await connectDatabase();
await clearData();
const created = await createUsers();
await createCourses(created);
await activateSubscription(created.subscriber);
await createHistory();

console.log(`Seeded "${mongoose.connection.name}". Demo logins:`);
console.table(
  Object.values(users).map(({ email, role = 'user' }) => ({
    email,
    role,
    password: DEMO_PASSWORD,
  }))
);
await disconnectDatabase();
