import { config } from '../config.js';
import {
  ENDED_STATUSES,
  isSignatureValid,
  payments,
} from '../services/payments.js';
import { Payment } from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../utils/constants.js';

const DAY = 24 * 60 * 60 * 1000;

export const getPaymentKey = (req, res) => {
  res.json({
    success: true,
    key: payments.keyId,
    mode: config.payments.mode,
  });
};

export const buySubscription = async (req, res) => {
  const { user } = req;
  if (user.role !== ROLES.user) {
    throw new ApiError(400, 'Only students can buy a subscription');
  }
  if (user.hasActiveSubscription()) {
    throw new ApiError(409, 'You already have an active subscription');
  }

  // An unpaid subscription is reused, so a payment made in another tab still matches this account.
  const pendingId = user.subscription?.id;
  const pendingStatus =
    pendingId && (await payments.getSubscriptionStatus(pendingId));

  if (!pendingId || ENDED_STATUSES.includes(pendingStatus)) {
    const { id, status } = await payments.createSubscription();
    user.subscription = { id, status };
    await user.save();
  } else if (pendingStatus !== 'created') {
    throw new ApiError(
      409,
      'An earlier payment was made but not confirmed here. Please contact us before paying again.'
    );
  }

  res.status(201).json({
    success: true,
    subscriptionId: user.subscription.id,
  });
};

export const verifyPayment = async (req, res) => {
  const { user } = req;
  const payment = req.body;
  const subscriptionId = user.subscription?.id;

  // Signed against the id stored for this user, never the one sent by the client.
  const isAuthentic =
    subscriptionId &&
    isSignatureValid(payments.secret, {
      paymentId: payment.razorpay_payment_id,
      subscriptionId,
      signature: payment.razorpay_signature,
    });
  if (!isAuthentic) {
    throw new ApiError(400, 'The payment could not be verified');
  }

  await Payment.updateOne(
    { razorpay_payment_id: payment.razorpay_payment_id },
    {
      $setOnInsert: {
        user: user._id,
        razorpay_subscription_id: subscriptionId,
        razorpay_signature: payment.razorpay_signature,
      },
    },
    { upsert: true }
  );
  user.subscription.status = 'active';
  await user.save();

  res.json({ success: true, reference: payment.razorpay_payment_id });
};

/** Local test mode only. Returns what Razorpay Checkout would hand to the browser. */
export const completeTestPayment = (req, res) => {
  const { user } = req;
  if (!user.subscription?.id || user.hasActiveSubscription()) {
    throw new ApiError(400, 'There is no subscription waiting for payment');
  }
  res.json({
    success: true,
    payment: payments.completePayment(user.subscription.id),
  });
};

export const cancelSubscription = async (req, res) => {
  const { user } = req;
  if (!user.hasActiveSubscription()) {
    throw new ApiError(400, 'You do not have an active subscription');
  }

  const { id } = user.subscription;
  const { refundDays } = config.payments;

  await payments.cancelSubscription(id);

  const payment = await Payment.findOne({
    razorpay_subscription_id: id,
    status: 'paid',
  });
  const isRefundable =
    payment && Date.now() - payment.createdAt.getTime() < refundDays * DAY;

  if (isRefundable) {
    await payments.refundPayment(payment.razorpay_payment_id);
    payment.status = 'refunded';
    await payment.save();
  }

  user.subscription = undefined;
  await user.save();

  res.json({
    success: true,
    refunded: Boolean(isRefundable),
    message: isRefundable
      ? 'Subscription cancelled. You will receive a full refund within 7 days.'
      : `Subscription cancelled. No refund is due, because the ${refundDays}-day refund window has passed.`,
  });
};
