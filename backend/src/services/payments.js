import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

const BILLING_CYCLES = 12;
export const ENDED_STATUSES = ['cancelled', 'completed', 'expired'];

const createSignature = (secret, paymentId, subscriptionId) =>
  crypto
    .createHmac('sha256', secret)
    .update(`${paymentId}|${subscriptionId}`)
    .digest('hex');

export const isSignatureValid = (
  secret,
  { paymentId, subscriptionId, signature }
) => {
  const expected = Buffer.from(
    createSignature(secret, paymentId, subscriptionId)
  );
  const received = Buffer.from(signature);
  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
};

const createRazorpayProvider = ({ keyId, keySecret, planId }) => {
  const client = new Razorpay({ key_id: keyId, key_secret: keySecret });

  // The SDK rejects with plain objects, which would otherwise reach the client as a blank 500.
  const call = async request => {
    try {
      return await request();
    } catch (error) {
      console.error(
        'Razorpay request failed',
        error?.error?.description ?? error
      );
      throw new ApiError(
        502,
        'The payment provider did not respond correctly. Please try again.'
      );
    }
  };

  return {
    keyId,
    secret: keySecret,
    createSubscription: () =>
      call(() =>
        client.subscriptions.create({
          plan_id: planId,
          customer_notify: 1,
          total_count: BILLING_CYCLES,
        })
      ),
    getSubscriptionStatus: async id => {
      const subscription = await call(() => client.subscriptions.fetch(id));
      return subscription.status;
    },
    // Safe to repeat, so a cancellation that failed half-way can be retried.
    cancelSubscription: async id => {
      const { status } = await call(() => client.subscriptions.fetch(id));
      if (!ENDED_STATUSES.includes(status)) {
        await call(() => client.subscriptions.cancel(id));
      }
    },
    refundPayment: id => call(() => client.payments.refund(id)),
  };
};

const randomId = prefix => `${prefix}_${crypto.randomBytes(8).toString('hex')}`;

/** Stands in for Razorpay on a developer machine. config.js never selects it in production. */
const createTestProvider = () => {
  const secret = crypto.randomBytes(32).toString('hex');

  return {
    keyId: 'local_test_mode',
    secret,
    createSubscription: async () => ({
      id: randomId('sub_test'),
      status: 'created',
    }),
    getSubscriptionStatus: async () => 'created',
    cancelSubscription: async () => {},
    refundPayment: async () => {},
    completePayment: subscriptionId => {
      const paymentId = randomId('pay_test');
      return {
        razorpay_payment_id: paymentId,
        razorpay_subscription_id: subscriptionId,
        razorpay_signature: createSignature(secret, paymentId, subscriptionId),
      };
    },
  };
};

export const payments =
  config.payments.mode === 'razorpay'
    ? createRazorpayProvider(config.payments)
    : createTestProvider();
