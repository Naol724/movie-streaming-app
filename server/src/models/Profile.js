import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    displayName:     { type: String, required: true, trim: true, maxlength: 50 },
    avatar:          { type: String, default: '' },
    color:           { type: String, default: '#8B5CF6' },
    isKids:          { type: Boolean, default: false },
    preferredGenres: [{ type: Number }],  // TMDB genre IDs
    preferredLanguage: { type: String, default: 'en' },
  },
  { timestamps: true }
);

profileSchema.index({ user: 1 });

const Profile = mongoose.model('Profile', profileSchema);
export default Profile;
