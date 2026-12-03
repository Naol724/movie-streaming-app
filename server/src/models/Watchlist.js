import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId:      { type: Number, required: true },
    mediaType:   { type: String, enum: ['movie', 'tv'], required: true },
    title:       { type: String, required: true },
    posterPath:  { type: String, default: '' },
    releaseDate: { type: String, default: '' },
    voteAverage: { type: Number, default: 0 },
    status:      { type: String, enum: ['want_to_watch', 'watching', 'watched'], default: 'want_to_watch' },
  },
  { timestamps: true }
);

// Each user can only add a specific movie once
watchlistSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });
watchlistSchema.index({ user: 1 });

const Watchlist = mongoose.model('Watchlist', watchlistSchema);
export default Watchlist;
