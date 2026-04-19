const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validateRequest');
const {
  register,
  login,
  getMe,
  updateDetails,
  updatePassword,
  getUsers,
  getUser
} = require('../controllers/auth');

const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('location').notEmpty().withMessage('Location is required'),
  validateRequest
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').exists().withMessage('Password is required'),
  validateRequest
], login);

// Protected routes
router.get('/me', protect, getMe);
router.put('/updatedetails', protect, [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('location').optional().notEmpty().withMessage('Location cannot be empty'),
  validateRequest
], updateDetails);
router.put('/updatepassword', protect, [
  body('currentPassword').exists().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  validateRequest
], updatePassword);

// Admin routes
router.get('/users', protect, getUsers);
router.get('/users/:id', protect, getUser);

module.exports = router;