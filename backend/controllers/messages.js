const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get messages for a conversation
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Create conversation ID
    const ids = [req.user.id, userId].sort();
    const conversationId = ids.join('_');

    const messages = await Message.find({ conversationId })
      .populate('fromId', 'name initials avatarHue')
      .populate('toId', 'name initials avatarHue')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { conversationId, toId: req.user.id, read: false },
      { read: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { toId, body } = req.body;

    // Validate recipient exists
    const recipient = await User.findById(toId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        error: 'Recipient not found'
      });
    }

    // Create message
    const message = await Message.create({
      fromId: req.user.id,
      toId,
      body,
      time: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    });

    // Populate sender info
    await message.populate('fromId', 'name initials avatarHue');
    await message.populate('toId', 'name initials avatarHue');

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get conversations list
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res, next) => {
  try {
    // Get all messages where user is sender or recipient
    const messages = await Message.find({
      $or: [{ fromId: req.user.id }, { toId: req.user.id }]
    })
    .populate('fromId', 'name initials avatarHue location')
    .populate('toId', 'name initials avatarHue location')
    .sort({ createdAt: -1 });

    // Group by conversation
    const conversations = {};
    messages.forEach(message => {
      const otherUserId = message.fromId._id.toString() === req.user.id.toString()
        ? message.toId._id.toString()
        : message.fromId._id.toString();

      if (!conversations[otherUserId]) {
        conversations[otherUserId] = {
          user: message.fromId._id.toString() === req.user.id.toString() ? message.toId : message.fromId,
          lastMessage: message,
          unreadCount: 0
        };
      }

      // Count unread messages
      if (message.toId._id.toString() === req.user.id.toString() && !message.read) {
        conversations[otherUserId].unreadCount += 1;
      }
    });

    const conversationList = Object.values(conversations);

    res.status(200).json({
      success: true,
      count: conversationList.length,
      data: conversationList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark messages as read
// @route   PUT /api/messages/:userId/read
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const ids = [req.user.id, userId].sort();
    const conversationId = ids.join('_');

    await Message.updateMany(
      { conversationId, toId: req.user.id, read: false },
      { read: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unread message count
// @route   GET /api/messages/unread
// @access  Private
const getUnreadCount = async (req, res, next) => {
  try {
    const unreadCount = await Message.countDocuments({
      toId: req.user.id,
      read: false
    });

    res.status(200).json({
      success: true,
      data: { unreadCount }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  sendMessage,
  getConversations,
  markAsRead,
  getUnreadCount
};