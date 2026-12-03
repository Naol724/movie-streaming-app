import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    reporter:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    contentType: { type: String, enum: ['review', 'user'], required: true },
    contentId:   { type: mongoose.Schema.Types.ObjectId, required: true },
    reason:      {
      type: String,
      enum: ['spam', 'hate_speech', 'misinformation', 'harassment', 'other'],
      required: true,
    },
    details:     { type: String, maxlength: 500, default: '' },
    status:      { type: String, enum: ['open', 'reviewed', 'dismissed'], default: 'open' },
    reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt:  { type: Date, default: null },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reporter: 1 });

const Report = mongoose.model('Report', reportSchema);
export default Report;
