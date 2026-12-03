import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId:      { type: Number, required: true },
    mediaType:   { type: String, enum: ['movie', 'tv'], required: true },
    title:       { type: String, required: true },
    posterPath:  { type: String, default: '' },
    releaseDate: { type: String, default: '' },
    voteAverage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });
favoriteSchema.index({ user: 1 });

const Favorite = mongoose.model('Favorite', favoriteSchema);
export default Favorite;
