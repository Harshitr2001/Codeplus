import {
  activeSubscription,
  api,
  createUser,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadConfig } from '../src/config.js';
import { Payment } from '../src/models/Payment.js';
import { User } from '../src/models/User.js';
import { isSignatureValid } from '../src/services/payments.js';

const DAY = 24 * 60 * 60 * 1000;

const startPayment = async ({ auth }) => {
  const subscribe = await api
    .post('/api/subscribe')
    .set('Authorization', auth)
    .expect(201);
  const checkout = await api
    .post('/api/subscribe/testpayment')
    .set('Authorization', auth)
    .expect(200);
  return {
    subscriptionId: subscribe.body.subscriptionId,
    payment: checkout.body.payment,
  };
};

const verify = ({ auth }, payment) =>
  api.post('/api/paymentverification').set('Authorization', auth).send(payment);

const statusOf = async ({ user }) =>
  (await User.findById(user._id)).subscription?.status;

describe('subscription', () => {
  useTestDatabase();

  it('checks signatures against a known Razorpay-style example', () => {
    // printf 'pay_1|sub_1' | openssl dgst -sha256 -hmac secret
    const signature =
      '679de4f44c72e967f07e2681823ed21a33fca2ee7001396a083175def4316fb6';
    const check = values =>
      isSignatureValid('secret', {
        paymentId: 'pay_1',
        subscriptionId: 'sub_1',
        signature,
        ...values,
      });

    assert.equal(check({}), true);
    assert.equal(check({ paymentId: 'pay_2' }), false);
    assert.equal(check({ signature: signature.slice(1) }), false);
    assert.equal(check({ signature: '' }), false);
  });

  it('activates only after a payment signed for this user', async () => {
    const student = await createUser();
    const other = await createUser();
    const { payment } = await startPayment(student);
    const { payment: othersPayment } = await startPayment(other);

    await verify(student, {
      ...payment,
      razorpay_signature: 'f'.repeat(64),
    }).expect(400);
    await verify(student, othersPayment).expect(400);
    assert.equal(await statusOf(student), 'created');

    await verify(student, payment).expect(200);
    await verify(student, payment).expect(200);
    assert.equal(await statusOf(student), 'active');
    assert.equal(await Payment.countDocuments(), 1);

    await api
      .post('/api/subscribe')
      .set('Authorization', student.auth)
      .expect(409);
  });

  it('reuses an unpaid subscription and refuses staff', async () => {
    const student = await createUser();
    const first = await startPayment(student);
    const second = await startPayment(student);
    assert.equal(first.subscriptionId, second.subscriptionId);

    const faculty = await createUser({ role: 'faculty' });
    await api
      .post('/api/subscribe')
      .set('Authorization', faculty.auth)
      .expect(400);
  });

  it('refunds inside the window and blocks a replay afterwards', async () => {
    const student = await createUser();
    const { payment } = await startPayment(student);
    await verify(student, payment).expect(200);

    const { body } = await api
      .delete('/api/subscribe/cancel')
      .set('Authorization', student.auth)
      .expect(200);
    assert.equal(body.refunded, true);
    assert.equal((await Payment.findOne()).status, 'refunded');
    assert.equal(await statusOf(student), undefined);

    await verify(student, payment).expect(400);
    await api
      .delete('/api/subscribe/cancel')
      .set('Authorization', student.auth)
      .expect(400);
  });

  it('cancels without a refund after the window', async () => {
    const student = await createUser({ subscription: activeSubscription });
    await Payment.create({
      user: student.user._id,
      razorpay_payment_id: 'pay_old',
      razorpay_subscription_id: activeSubscription.id,
      razorpay_signature: 'signature',
      createdAt: new Date(Date.now() - 8 * DAY),
    });

    const { body } = await api
      .delete('/api/subscribe/cancel')
      .set('Authorization', student.auth)
      .expect(200);
    assert.equal(body.refunded, false);
    assert.equal((await Payment.findOne()).status, 'paid');
    assert.equal(await statusOf(student), undefined);
  });
});

describe('configuration', () => {
  const base = {
    DB_URL: 'mongodb://127.0.0.1:27017/codeplus_test',
    JWT_SECRET: 'x'.repeat(32),
    FRONTEND_URL: 'https://example.com/',
  };

  it('never falls back to test payments in production', () => {
    const services = {
      SMTP_EMAIL: 'a',
      SMTP_PASSWORD: 'b',
      MY_MAIL: 'c',
      CLOUDINARY_CLOUD_NAME: 'd',
      CLOUDINARY_API_KEY: 'e',
      CLOUDINARY_API_SECRET: 'f',
    };
    assert.throws(
      () => loadConfig({ ...base, ...services, NODE_ENV: 'production' }),
      /Razorpay is missing/
    );
    // An unset NODE_ENV counts as production.
    assert.throws(
      () => loadConfig({ ...base, ...services }),
      /Razorpay is missing/
    );
  });

  it('uses the local services in development and rejects half-set keys', () => {
    const local = loadConfig({ ...base, NODE_ENV: 'development' });
    assert.equal(local.payments.mode, 'test');
    assert.equal(local.storage.mode, 'local');
    assert.equal(local.frontendUrl, 'https://example.com');
    assert.throws(
      () =>
        loadConfig({
          ...base,
          NODE_ENV: 'development',
          RAZORPAY_API_KEY: 'key',
        }),
      /RAZORPAY_API_SECRET, PLAN_ID/
    );
  });
});
