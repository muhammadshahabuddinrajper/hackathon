const express = require('express');
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createNotification
} = require('../controllers/notifications');

const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getNotifications)
  .post(createNotification);

router.get('/unread', getUnreadCount);
router.put('/read-all', markAllAsRead);

router
  .route('/:id')
  .put(markAsRead)
  .delete(deleteNotification);

router.put('/:id/read', markAsRead);

module.exports = router;