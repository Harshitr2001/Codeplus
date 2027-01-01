import {
  activeSubscription,
  api,
  assetPath,
  createCourse,
  createUser,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Course } from '../src/models/Course.js';
import { User } from '../src/models/User.js';

describe('roles and ownership', () => {
  useTestDatabase();

  it('lets only an admin change roles, delete users and add faculty', async () => {
    const admin = await createUser({ role: 'admin' });
    const faculty = await createUser({ role: 'faculty' });
    const student = await createUser();
    const url = `/api/admin/user/${student.user._id}`;

    for (const { auth } of [faculty, student]) {
      await api
        .put(url)
        .set('Authorization', auth)
        .send({ role: 'faculty' })
        .expect(403);
      await api.delete(url).set('Authorization', auth).expect(403);
      await api.post('/api/addFaculty').set('Authorization', auth).expect(403);
      await api
        .get('/api/admin/faculties')
        .set('Authorization', auth)
        .expect(403);
    }

    await api
      .put(url)
      .set('Authorization', admin.auth)
      .send({ role: 'faculty' })
      .expect(200);
    assert.equal((await User.findById(student.user._id)).role, 'faculty');
  });

  it('cannot create or change an admin through the API', async () => {
    const admin = await createUser({ role: 'admin' });
    const other = await createUser({ role: 'admin' });
    const student = await createUser();

    await api
      .put(`/api/admin/user/${student.user._id}`)
      .set('Authorization', admin.auth)
      .send({ role: 'admin' })
      .expect(400);
    await api
      .put(`/api/admin/user/${other.user._id}`)
      .set('Authorization', admin.auth)
      .send({ role: 'user' })
      .expect(403);
    await api
      .delete(`/api/admin/user/${other.user._id}`)
      .set('Authorization', admin.auth)
      .expect(403);
  });

  it('keeps accounts that still own courses or an active subscription', async () => {
    const admin = await createUser({ role: 'admin' });
    const faculty = await createUser({ role: 'faculty' });
    const subscriber = await createUser({ subscription: activeSubscription });
    await createCourse(faculty.user);

    for (const { user } of [faculty, subscriber]) {
      await api
        .delete(`/api/admin/user/${user._id}`)
        .set('Authorization', admin.auth)
        .expect(409);
    }
  });

  it('stops faculty from changing the courses of others', async () => {
    const owner = await createUser({ role: 'faculty' });
    const other = await createUser({ role: 'faculty' });
    const course = await createCourse(owner.user);
    const lectureUrl = `/api/lecture?courseId=${course._id}&lectureId=${course.lectures[0]._id}`;

    await api
      .post(`/api/course/${course._id}`)
      .set('Authorization', other.auth)
      .field('title', 'Mine now')
      .field('description', 'Not allowed')
      .attach('file', assetPath('sample-lecture.mp4'))
      .expect(403);
    await api.delete(lectureUrl).set('Authorization', other.auth).expect(403);
    await api
      .delete(`/api/course/${course._id}`)
      .set('Authorization', other.auth)
      .expect(403);

    await api.delete(lectureUrl).set('Authorization', owner.auth).expect(200);
    await api.delete(lectureUrl).set('Authorization', owner.auth).expect(404);
    assert.equal((await Course.findById(course._id)).numOfVideos, 0);
  });

  it('removes a deleted course from every playlist', async () => {
    const owner = await createUser({ role: 'faculty' });
    const student = await createUser();
    const course = await createCourse(owner.user);
    const add = () =>
      api
        .post('/api/addtoplaylist')
        .set('Authorization', student.auth)
        .send({ id: course._id });

    await add().expect(200);
    await add().expect(409);
    await api
      .delete(`/api/course/${course._id}`)
      .set('Authorization', owner.auth)
      .expect(200);
    assert.equal((await User.findById(student.user._id)).playlist.length, 0);
  });

  it('identifies uploads by content, not by name', async () => {
    const { auth } = await createUser({ role: 'faculty' });
    const create = file =>
      api
        .post('/api/createcourse')
        .set('Authorization', auth)
        .field('title', 'Uploads')
        .field('description', 'Checks the poster')
        .field('category', 'Core CS')
        .attach('file', file, 'poster.jpg');

    await create(Buffer.from('<script>alert(1)</script>')).expect(400);
    await create(assetPath('mern-stack.jpg')).expect(201);
  });
});
