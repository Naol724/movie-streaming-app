import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId:           { type: Number, required: true },
    mediaType:        { type: String, enum: ['movie', 'tv'], required: true },
    rating:           { type: Number, min: 1, max: 10, required: true },
    content:          { type: String, trim: true, maxlength: 2000, default: '' },
    containsSpoilers: { type: Boolean, default: false },
    helpfulCount:     { type: Number, default: 0 },
    moderationStatus: {
      type:    String,
      enum:    ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    reportCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One review per user per title
reviewSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });
reviewSchema.index({ tmdbId: 1, mediaType: 1 });
reviewSchema.index({ moderationStatus: 1 });

const Review = mongoose.model('Review', reviewSchema);
export default Review;
