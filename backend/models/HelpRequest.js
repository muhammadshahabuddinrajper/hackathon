const mongoose = require('mongoose');

const helpRequestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  urgency: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  helpersInterested: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['Open', 'Solved', 'Closed'],
    default: 'Open'
  },
  helpers: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['Interested', 'Assigned', 'Completed'],
      default: 'Interested'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  solvedAt: Date,
  solvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
helpRequestSchema.index({ authorId: 1 });
helpRequestSchema.index({ status: 1 });
helpRequestSchema.index({ category: 1 });
helpRequestSchema.index({ urgency: 1 });
helpRequestSchema.index({ tags: 1 });
helpRequestSchema.index({ createdAt: -1 });
helpRequestSchema.index({ location: 1 });

// Virtual for request URL
helpRequestSchema.virtual('requestUrl').get(function() {
  return `/requests/${this._id}`;
});

// Virtual for time since creation
helpRequestSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
});

module.exports = mongoose.model('HelpRequest', helpRequestSchema);