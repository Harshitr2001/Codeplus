import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    razorpay_payment_id: { type: String, required: true, unique: true },
    razorpay_subscription_id: { type: String, required: true, index: true },
    razorpay_signature: { type: String, required: true },
    status: {
      type: String,
      enum: ['paid', 'refunded'],
      default: 'paid',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Payment = mongoose.model('Payment', paymentSchema);
