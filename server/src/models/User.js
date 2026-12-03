import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    passwordHash: {
      type:   String,
      select: false,  // Never returned in queries by default
    },
    avatar: {
      type:    String,
      default: '',
    },
    role: {
      type:    String,
      enum:    ['USER', 'ADMIN'],
      default: 'USER',
    },
    isEmailVerified: {
      type:    Boolean,
      default: false,
    },
    emailVerifyToken:   { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    preferences: {
      theme:            { type: String, enum: ['dark', 'light'], default: 'dark' },
      language:         { type: String, default: 'English' },
      audioDescription: { type: Boolean, default: false },
    },
    lastLoginAt: Date,
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toPublicJSON = function () {
  return {
    id:              this._id,
    name:            this.name,
    email:           this.email,
    avatar:          this.avatar,
    role:            this.role,
    isEmailVerified: this.isEmailVerified,
    preferences:     this.preferences,
    createdAt:       this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
