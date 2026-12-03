import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId:    { type: Number, required: true },
    mediaType: { type: String, enum: ['movie', 'tv'], required: true },
    score:     { type: Number, min: 0.5, max: 10, required: true },
  },
  { timestamps: true }
);

ratingSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });
ratingSchema.index({ tmdbId: 1, mediaType: 1 });

const Rating = mongoose.model('Rating', ratingSchema);
export default Rating;
