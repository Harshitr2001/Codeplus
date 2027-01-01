import { Router } from 'express';
import { config } from '../config.js';
import * as subscription from '../controllers/subscription.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { paymentSchema } from '../utils/schemas.js';

export const subscriptionRoutes = Router();

subscriptionRoutes.get('/razorpaykey', subscription.getPaymentKey);
subscriptionRoutes.post(
  '/subscribe',
  requireAuth,
  subscription.buySubscription
);
subscriptionRoutes.post(
  '/paymentverification',
  requireAuth,
  validateBody(paymentSchema),
  subscription.verifyPayment
);
subscriptionRoutes.delete(
  '/subscribe/cancel',
  requireAuth,
  subscription.cancelSubscription
);

if (config.payments.mode === 'test') {
  subscriptionRoutes.post(
    '/subscribe/testpayment',
    requireAuth,
    subscription.completeTestPayment
  );
}
