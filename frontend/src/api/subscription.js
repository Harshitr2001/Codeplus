import { client } from './client.js';

export const getPaymentKey = () => client.get('/razorpaykey');
export const startSubscription = () => client.post('/subscribe');
export const completeTestPayment = () => client.post('/subscribe/testpayment');
export const verifyPayment = payment =>
  client.post('/paymentverification', payment);
export const cancelSubscription = () => client.delete('/subscribe/cancel');
