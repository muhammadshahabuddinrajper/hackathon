const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validateRequest');
const {
  getMessages,
  sendMessage,
  getConversations,
  markAsRead,
  getUnreadCount
} = require('../controllers/messages');

const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/conversations', getConversations);
router.get('/unread', getUnreadCount);

router
  .route('/:userId')
  .get(getMessages);

router.put('/:userId/read', markAsRead);

router.post('/', [
  body('toId').notEmpty().withMessage('Recipient is required'),
  body('body').notEmpty().withMessage('Message body is required'),
  validateRequest
], sendMessage);

module.exports = router;