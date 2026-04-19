const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  role: {
    type: String,
    enum: ['Need Help', 'Can Help', 'Both'],
    default: 'Both'
  },
  initials: {
    type: String,
    required: true,
    maxlength: [5, 'Initials cannot be more than 5 characters']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  interests: [{
    type: String,
    trim: true
  }],
  badges: [{
    type: String,
    trim: true
  }],
  trust: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  contributions: {
    type: Number,
    default: 0,
    min: 0
  },
  avatarHue: {
    type: Number,
    default: 30,
    min: 0,
    max: 360
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
userSchema.index({ role: 1 });
userSchema.index({ location: 1 });

// Virtual for user's full profile URL (if needed)
userSchema.virtual('profileUrl').get(function() {
  return `/profile/${this._id}`;
});

module.exports = mongoose.model('User', userSchema);