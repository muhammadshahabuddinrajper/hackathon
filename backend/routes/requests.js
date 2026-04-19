const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validateRequest');
const {
  getRequests,
  getRequest,
  createRequest,
  updateRequest,
  deleteRequest,
  expressInterest,
  solveRequest
} = require('../controllers/requests');

const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getRequests)
  .post([
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('location').notEmpty().withMessage('Location is required'),
    validateRequest
  ], createRequest);

router
  .route('/:id')
  .get(getRequest)
  .put([
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().notEmpty().withMessage('Description cannot be empty'),
    body('category').optional().notEmpty().withMessage('Category cannot be empty'),
    body('location').optional().notEmpty().withMessage('Location cannot be empty'),
    validateRequest
  ], updateRequest)
  .delete(deleteRequest);

router.put('/:id/interest', expressInterest);
router.put('/:id/solve', solveRequest);

module.exports = router;