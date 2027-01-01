import mongoose from 'mongoose';

const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  video: {
    public_id: { type: String, required: true },
    url: String,
    delivery: {
      type: String,
      enum: ['upload', 'authenticated', 'local'],
      default: 'upload',
    },
  },
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    poster: {
      public_id: { type: String, required: true },
      url: { type: String, required: true },
    },
    lectures: [lectureSchema],
    numOfVideos: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Course = mongoose.model('Course', courseSchema);
