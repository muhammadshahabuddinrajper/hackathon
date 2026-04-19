const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get all help requests
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = HelpRequest.find(JSON.parse(queryStr)).populate('authorId', 'name initials avatarHue location');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await HelpRequest.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const requests = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: requests.length,
      pagination,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single help request
// @route   GET /api/requests/:id
// @access  Private
const getRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id)
      .populate('authorId', 'name initials avatarHue location skills')
      .populate('helpers.userId', 'name initials avatarHue')
      .populate('solvedBy', 'name initials avatarHue');

    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new help request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.authorId = req.user.id;

    const request = await HelpRequest.create(req.body);

    // Create notification for new request
    await Notification.create({
      userId: req.user.id,
      title: `"${request.title}" was posted in the community feed`,
      kind: 'Request',
      time: 'Just now',
      relatedRequestId: request._id
    });

    res.status(201).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update help request
// @route   PUT /api/requests/:id
// @access  Private
const updateRequest = async (req, res, next) => {
  try {
    let request = await HelpRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    // Make sure user is request owner
    if (request.authorId.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this request'
      });
    }

    request = await HelpRequest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete help request
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    // Make sure user is request owner
    if (request.authorId.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this request'
      });
    }

    await request.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Express interest in helping
// @route   PUT /api/requests/:id/interest
// @access  Private
const expressInterest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    // Check if user already expressed interest
    const existingInterest = request.helpers.find(
      helper => helper.userId.toString() === req.user.id
    );

    if (existingInterest) {
      return res.status(400).json({
        success: false,
        error: 'Already expressed interest in this request'
      });
    }

    // Add user to helpers
    request.helpers.push({
      userId: req.user.id,
      status: 'Interested'
    });

    request.helpersInterested = request.helpers.length;
    await request.save();

    // Create notification for request author
    await Notification.create({
      userId: request.authorId,
      title: `${req.user.name} offered help on "${request.title}"`,
      kind: 'Match',
      time: 'Just now',
      relatedRequestId: request._id,
      relatedUserId: req.user.id
    });

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark request as solved
// @route   PUT /api/requests/:id/solve
// @access  Private
const solveRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    // Make sure user is request owner
    if (request.authorId.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to solve this request'
      });
    }

    request.status = 'Solved';
    request.solvedAt = new Date();
    request.solvedBy = req.user.id;

    await request.save();

    // Create notification
    await Notification.create({
      userId: req.user.id,
      title: `"${request.title}" was marked as solved`,
      kind: 'Status',
      time: 'Just now',
      relatedRequestId: request._id
    });

    // Increase trust score for helpers
    const helpers = request.helpers.filter(h => h.status === 'Completed');
    for (const helper of helpers) {
      const user = await User.findById(helper.userId);
      if (user) {
        user.trust = Math.min(100, user.trust + 5);
        user.contributions += 1;
        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRequests,
  getRequest,
  createRequest,
  updateRequest,
  deleteRequest,
  expressInterest,
  solveRequest
};