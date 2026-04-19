const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  kind: {
    type: String,
    enum: ['Status', 'Match', 'Request', 'Reputation', 'Insight'],
    required: [true, 'Notification kind is required']
  },
  time: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  relatedRequestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HelpRequest'
  },
  relatedUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
notificationSchema.index({ userId: 1 });
notificationSchema.index({ userId: 1, read: 1 });
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ kind: 1 });
notificationSchema.index({ createdAt: -1 });

// Virtual for notification URL based on kind
notificationSchema.virtual('notificationUrl').get(function() {
  switch (this.kind) {
    case 'Request':
      return '/requests';
    case 'Match':
      return this.relatedRequestId ? `/requests/${this.relatedRequestId}` : '/dashboard';
    case 'Status':
      return this.relatedRequestId ? `/requests/${this.relatedRequestId}` : '/dashboard';
    case 'Reputation':
      return '/profile';
    case 'Insight':
      return '/ai-center';
    default:
      return '/dashboard';
  }
});

// Method to mark as read
notificationSchema.methods.markAsRead = function() {
  this.read = true;
  this.readAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Notification', notificationSchema);