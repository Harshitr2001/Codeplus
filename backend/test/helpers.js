// Imported first by every test file, so these values are in place before config.js is read.
process.env.NODE_ENV = 'test';
process.env.DB_URL = 'mongodb://127.0.0.1:27017/codeplus_test';
process.env.JWT_SECRET = 'a-secret-that-is-only-used-in-automated-tests';
process.env.FRONTEND_URL = 'http://localhost:4112';

const fs = await import('node:fs/promises');
const path = await import('node:path');
const { after, before, beforeEach } = await import('node:test');
const { default: mongoose } = await import('mongoose');
const { default: supertest } = await import('supertest');
const { createApp } = await import('../src/app.js');
const { config } = await import('../src/config.js');
const { connectDatabase, disconnectDatabase } =
  await import('../src/database.js');
const { Course } = await import('../src/models/Course.js');
const { User } = await import('../src/models/User.js');
const { saveVideo } = await import('../src/services/storage.js');
const { signSessionToken } = await import('../src/utils/tokens.js');

export const PASSWORD = 'correct-horse';
export const api = supertest(createApp());

export const assetPath = name =>
  path.join(import.meta.dirname, '../seed/assets', name);

export const useTestDatabase = () => {
  before(async () => {
    await connectDatabase();
    await Promise.all(
      Object.values(mongoose.models).map(model => model.init())
    );
  });
  beforeEach(() =>
    Promise.all(Object.values(mongoose.models).map(model => model.deleteMany()))
  );
  after(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
    await fs.rm(config.storage.directory, { recursive: true, force: true });
  });
};

let counter = 0;

export const createUser = async (fields = {}) => {
  counter += 1;
  const user = await User.create({
    name: `User ${counter}`,
    email: `user${counter}@codeplus.test`,
    password: PASSWORD,
    verified: true,
    ...fields,
  });
  return { user, auth: `Bearer ${signSessionToken(user)}` };
};

export const activeSubscription = { id: 'sub_active', status: 'active' };

export const createCourse = async owner =>
  Course.create({
    title: 'Testing Express',
    description: 'How to test an API',
    category: 'Web development',
    createdBy: owner._id,
    poster: { public_id: 'poster.jpg', url: '/uploads/poster.jpg' },
    numOfVideos: 1,
    lectures: [
      {
        title: 'Introduction',
        description: 'First steps',
        video: await saveVideo({
          path: assetPath('sample-lecture.mp4'),
          extension: 'mp4',
        }),
      },
    ],
  });
