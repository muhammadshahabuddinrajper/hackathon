const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  fromId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  toId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient is required']
  },
  body: {
    type: String,
    required: [true, 'Message body is required'],
    trim: true,
    maxlength: [1000, 'Message cannot be more than 1000 characters']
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
  conversationId: {
    type: String,
    required: true,
    index: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
messageSchema.index({ fromId: 1, toId: 1 });
messageSchema.index({ createdAt: -1 });
messageSchema.index({ read: 1 });

// Compound index for conversation queries
messageSchema.index({ conversationId: 1, createdAt: -1 });

// Virtual for formatted time
messageSchema.virtual('formattedTime').get(function() {
  return this.time;
});

// Pre-save middleware to generate conversationId
messageSchema.pre('save', function(next) {
  if (!this.conversationId) {
    // Create conversation ID as sorted combination of user IDs
    const ids = [this.fromId.toString(), this.toId.toString()].sort();
    this.conversationId = ids.join('_');
  }
  next();
});

module.exports = mongoose.model('Message', messageSchema);