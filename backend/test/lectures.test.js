import {
  activeSubscription,
  api,
  createCourse,
  createUser,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Course } from '../src/models/Course.js';
import { User } from '../src/models/User.js';

describe('lecture access', () => {
  useTestDatabase();

  const openCourse = async accounts => {
    const owner = await createUser({ role: 'faculty' });
    const course = await createCourse(owner.user);
    const watch = ({ auth }) =>
      api.get(`/api/course/${course._id}`).set('Authorization', auth);
    return { owner, course, watch, ...accounts };
  };

  it('opens lectures to subscribers, admins and the owner only', async () => {
    const { owner, course, watch } = await openCourse();
    const subscriber = await createUser({ subscription: activeSubscription });
    const unpaid = await createUser({
      subscription: { id: 'sub_new', status: 'created' },
    });

    await watch(subscriber).expect(200);
    await watch(owner).expect(200);
    await watch(await createUser({ role: 'admin' })).expect(200);
    await watch(unpaid).expect(403);
    await watch(await createUser()).expect(403);
    await watch(await createUser({ role: 'faculty' })).expect(403);
    await api.get(`/api/course/${course._id}`).expect(401);
  });

  it('counts a view for students but not for staff', async () => {
    const { owner, course, watch } = await openCourse();
    await watch(owner).expect(200);
    await watch(await createUser({ subscription: activeSubscription }));
    assert.equal((await Course.findById(course._id)).views, 1);
  });

  it('does not list lectures in the public catalogue', async () => {
    await openCourse();
    const { body } = await api.get('/api/courses?keyword=express').expect(200);
    assert.equal(body.courses.length, 1);
    assert.equal(body.courses[0].lectures, undefined);
    await api.get('/api/courses?keyword=%5B(').expect(200);
  });

  it('streams a video only with a valid link and a current subscription', async () => {
    const { course, watch } = await openCourse();
    const subscriber = await createUser({ subscription: activeSubscription });
    const { body } = await watch(subscriber).expect(200);
    const { url } = body.lectures[0].video;

    const video = await api.get(url).set('Range', 'bytes=0-99').expect(206);
    assert.equal(video.headers['content-type'], 'video/mp4');

    const [path] = url.split('?');
    await api.get(path).expect(403);
    await api
      .get(`${path}?token=${subscriber.auth.replace('Bearer ', '')}`)
      .expect(403);
    await api.get(`/uploads/${course.lectures[0].video.public_id}`).expect(404);

    await User.updateOne(
      { _id: subscriber.user._id },
      { $unset: { subscription: 1 } }
    );
    await api.get(url).expect(403);
  });
});
