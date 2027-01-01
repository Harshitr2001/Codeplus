import { api, createUser, PASSWORD, useTestDatabase } from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import { User } from '../src/models/User.js';
import { createLinkToken } from '../src/utils/tokens.js';

const SECRET_FIELDS =
  /password|tokenVersion|resetPassword|emailVerification|public_id/i;

describe('accounts', () => {
  useTestDatabase();

  it('creates an unverified student even when a role is sent', async () => {
    await api
      .post('/api/register')
      .field('name', 'Mallory')
      .field('email', 'Mallory@Codeplus.test')
      .field('password', PASSWORD)
      .field('role', 'admin')
      .field('verified', 'true')
      .field('isFaculty', 'true')
      .expect(201);

    const user = await User.findOne({ email: 'mallory@codeplus.test' });
    assert.equal(user.role, 'user');
    assert.equal(user.verified, false);
    assert.equal(user.wantedTobeFaculty, true);
  });

  it('refuses login until the email is verified', async () => {
    const { token, hash } = createLinkToken();
    const { user } = await createUser({
      verified: false,
      emailVerificationToken: hash,
      emailVerificationExpire: new Date(Date.now() + 1000 * 60),
    });
    await api.post('/api/verifyEmail').send({ token: 'wrong' }).expect(400);
    await api.post('/api/verifyEmail').send({ token }).expect(200);
    await api.post('/api/verifyEmail').send({ token }).expect(400);
    await api
      .post('/api/login')
      .send({ email: user.email, password: PASSWORD })
      .expect(200);

    const { user: unverified } = await createUser({ verified: false });
    await api
      .post('/api/login')
      .send({ email: unverified.email, password: PASSWORD })
      .expect(403);
  });

  it('never returns password hashes or token hashes', async () => {
    const { user } = await createUser();
    const login = await api
      .post('/api/login')
      .send({ email: user.email, password: PASSWORD })
      .expect(200);
    assert.doesNotMatch(JSON.stringify(login.body.user), SECRET_FIELDS);

    const { auth } = await createUser({ role: 'admin' });
    await createUser({ wantedTobeFaculty: true });
    const list = await api
      .get('/api/admin/faculties')
      .set('Authorization', auth)
      .expect(200);
    assert.equal(list.body.users.length, 1);
    assert.doesNotMatch(JSON.stringify(list.body.users), SECRET_FIELDS);
  });

  it('rejects query objects in place of text', async () => {
    await createUser();
    await api
      .post('/api/login')
      .send({ email: { $ne: null }, password: PASSWORD })
      .expect(400);
  });

  it('ends existing sessions when the password changes', async () => {
    const { auth } = await createUser();
    const change = await api
      .put('/api/changepassword')
      .set('Authorization', auth)
      .send({ oldPassword: PASSWORD, newPassword: 'another-password' })
      .expect(200);

    await api.get('/api/me').set('Authorization', auth).expect(401);
    await api
      .get('/api/me')
      .set('Authorization', `Bearer ${change.body.token}`)
      .expect(200);
  });

  it('accepts a reset link once and only before it expires', async () => {
    const { token, hash } = createLinkToken();
    const { user } = await createUser({
      resetPasswordToken: hash,
      resetPasswordExpire: new Date(Date.now() - 1000),
    });
    const reset = () =>
      api
        .put(`/api/resetpassword/${token}`)
        .send({ password: 'brand-new-password' });

    await reset().expect(400);
    await User.updateOne(
      { _id: user._id },
      { resetPasswordExpire: new Date(Date.now() + 60_000) }
    );
    await reset().expect(200);
    await reset().expect(400);
  });

  it('gives the same answer for known and unknown emails', async () => {
    const { user } = await createUser();
    const known = await api
      .post('/api/forgetpassword')
      .send({ email: user.email });
    const unknown = await api
      .post('/api/forgetpassword')
      .send({ email: 'nobody@codeplus.test' });
    assert.deepEqual(known.body, unknown.body);
  });

  it('keeps the old email until the new one is confirmed', async () => {
    const { user, auth } = await createUser();
    await api
      .put('/api/updateprofile')
      .set('Authorization', auth)
      .send({ name: 'New Name', email: 'new@codeplus.test' })
      .expect(200);

    const saved = await User.findById(user._id);
    assert.equal(saved.email, user.email);
    assert.equal(saved.pendingEmail, 'new@codeplus.test');
  });

  it('rejects tokens signed for another purpose', async () => {
    const { user } = await createUser();
    const token = jwt.sign(
      { id: user._id.toString(), version: 0 },
      process.env.JWT_SECRET,
      { audience: 'video' }
    );
    await api
      .get('/api/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });
});
