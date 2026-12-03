import mongoose from 'mongoose';

const viewingHistorySchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId:      { type: Number, required: true },
    mediaType:   { type: String, enum: ['movie', 'tv'], required: true },
    title:       { type: String, required: true },
    posterPath:  { type: String, default: '' },
    viewedAt:    { type: Date, default: Date.now },
  },
  { timestamps: false }
);

viewingHistorySchema.index({ user: 1, viewedAt: -1 });
viewingHistorySchema.index({ user: 1, tmdbId: 1, mediaType: 1 });

const ViewingHistory = mongoose.model('ViewingHistory', viewingHistorySchema);
export default ViewingHistory;
