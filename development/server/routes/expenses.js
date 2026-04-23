import express from 'express';
import { body, validationResult, query } from 'express-validator';
import Expense from '../models/Expense.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Get all expenses for user
// @route   GET /api/expenses
// @access  Private
router.get('/', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('type').optional().isIn(['seeds', 'fertilizer', 'pesticides', 'labor', 'machinery', 'fuel', 'irrigation', 'transport', 'storage', 'marketing', 'other']),
  query('category').optional().isIn(['input', 'operational', 'maintenance', 'marketing', 'other']),
  query('field').optional().trim(),
  query('crop').optional().trim(),
  query('season').optional().isIn(['kharif', 'rabi', 'zaid', 'annual']),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('sortBy').optional().isIn(['date', 'amount', 'type', 'createdAt']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 10,
      type,
      category,
      field,
      crop,
      season,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { user: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (field) filter.field = new RegExp(field, 'i');
    if (crop) filter.crop = new RegExp(crop, 'i');
    if (season) filter.season = season;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query
    const expenses = await Expense.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('user', 'name farmName');

    const total = await Expense.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        expenses,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: total,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching expenses',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'name farmName');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      data: { expense }
    });
  } catch (error) {
    console.error('Get expense error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error fetching expense',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private
router.post('/', [
  body('type')
    .isIn(['seeds', 'fertilizer', 'pesticides', 'labor', 'machinery', 'fuel', 'irrigation', 'transport', 'storage', 'marketing', 'other'])
    .withMessage('Please select a valid expense type'),
  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number'),
  body('field')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Field name is required and cannot exceed 100 characters'),
  body('crop')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Crop name is required and cannot exceed 100 characters'),
  body('season')
    .isIn(['kharif', 'rabi', 'zaid', 'annual'])
    .withMessage('Please select a valid season'),
  body('date')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('quantity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Quantity must be a positive number'),
  body('unitPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Unit price must be a positive number'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Add user to request body
    req.body.user = req.user._id;

    const expense = await Expense.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      data: { expense }
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating expense',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private
router.put('/:id', [
  body('type')
    .optional()
    .isIn(['seeds', 'fertilizer', 'pesticides', 'labor', 'machinery', 'fuel', 'irrigation', 'transport', 'storage', 'marketing', 'other'])
    .withMessage('Please select a valid expense type'),
  body('amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number'),
  body('field')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Field name cannot exceed 100 characters'),
  body('crop')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Crop name cannot exceed 100 characters'),
  body('season')
    .optional()
    .isIn(['kharif', 'rabi', 'zaid', 'annual'])
    .withMessage('Please select a valid season'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('quantity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Quantity must be a positive number'),
  body('unitPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Unit price must be a positive number'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Expense updated successfully',
      data: { expense }
    });
  } catch (error) {
    console.error('Update expense error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error updating expense',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    console.error('Delete expense error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error deleting expense',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get expense statistics
// @route   GET /api/expenses/stats/summary
// @access  Private
router.get('/stats/summary', async (req, res) => {
  try {
    const userId = req.user._id;

    // Get total expenses
    const totalExpenses = await Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get expenses by type
    const expensesByType = await Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    // Get expenses by month (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const expensesByMonth = await Expense.aggregate([
      { $match: { user: userId, date: { $gte: twelveMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Get recent expenses (last 5)
    const recentExpenses = await Expense.find({ user: userId })
      .sort({ date: -1 })
      .limit(5)
      .select('type amount date field crop');

    res.json({
      success: true,
      data: {
        totalExpenses: totalExpenses[0]?.total || 0,
        expensesByType,
        expensesByMonth,
        recentExpenses,
        totalRecords: await Expense.countDocuments({ user: userId })
      }
    });
  } catch (error) {
    console.error('Get expense stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching expense statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

export default router;
