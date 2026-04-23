import express from 'express';
import { body, validationResult, query } from 'express-validator';
import Yield from '../models/Yield.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Get all yields for user
// @route   GET /api/yields
// @access  Private
router.get('/', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('crop').optional().trim(),
  query('field').optional().trim(),
  query('season').optional().isIn(['kharif', 'rabi', 'zaid', 'annual']),
  query('quality').optional().isIn(['premium', 'grade_a', 'grade_b', 'grade_c', 'reject']),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('sortBy').optional().isIn(['harvestDate', 'amount', 'totalValue', 'yieldPerArea', 'createdAt']),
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
      crop,
      field,
      season,
      quality,
      startDate,
      endDate,
      sortBy = 'harvestDate',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { user: req.user._id };

    if (crop) filter.crop = new RegExp(crop, 'i');
    if (field) filter.field = new RegExp(field, 'i');
    if (season) filter.season = season;
    if (quality) filter.quality = quality;

    if (startDate || endDate) {
      filter.harvestDate = {};
      if (startDate) filter.harvestDate.$gte = new Date(startDate);
      if (endDate) filter.harvestDate.$lte = new Date(endDate);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query
    const yields = await Yield.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('user', 'name farmName');

    const total = await Yield.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        yields,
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
    console.error('Get yields error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching yields',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get single yield
// @route   GET /api/yields/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const yieldData = await Yield.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'name farmName');

    if (!yieldData) {
      return res.status(404).json({
        success: false,
        message: 'Yield not found'
      });
    }

    res.json({
      success: true,
      data: { yield: yieldData }
    });
  } catch (error) {
    console.error('Get yield error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid yield ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error fetching yield',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Create new yield
// @route   POST /api/yields
// @access  Private
router.post('/', [
  body('crop')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Crop name is required and cannot exceed 100 characters'),
  body('field')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Field name is required and cannot exceed 100 characters'),
  body('season')
    .isIn(['kharif', 'rabi', 'zaid', 'annual'])
    .withMessage('Please select a valid season'),
  body('plantingDate')
    .isISO8601()
    .withMessage('Please provide a valid planting date'),
  body('harvestDate')
    .isISO8601()
    .withMessage('Please provide a valid harvest date'),
  body('area')
    .isFloat({ min: 0 })
    .withMessage('Area must be a positive number'),
  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Yield amount must be a positive number'),
  body('unit')
    .isIn(['kg', 'quintal', 'ton', 'liters', 'pieces', 'bags'])
    .withMessage('Please select a valid unit'),
  body('pricePerUnit')
    .isFloat({ min: 0 })
    .withMessage('Price per unit must be a positive number')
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

    // Validate harvest date is after planting date
    if (new Date(req.body.harvestDate) <= new Date(req.body.plantingDate)) {
      return res.status(400).json({
        success: false,
        message: 'Harvest date must be after planting date'
      });
    }

    // Add user to request body
    req.body.user = req.user._id;

    const yieldData = await Yield.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Yield recorded successfully',
      data: { yield: yieldData }
    });
  } catch (error) {
    console.error('Create yield error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating yield record',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Update yield
// @route   PUT /api/yields/:id
// @access  Private
router.put('/:id', [
  body('crop')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Crop name cannot exceed 100 characters'),
  body('field')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Field name cannot exceed 100 characters'),
  body('season')
    .optional()
    .isIn(['kharif', 'rabi', 'zaid', 'annual'])
    .withMessage('Please select a valid season'),
  body('plantingDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid planting date'),
  body('harvestDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid harvest date'),
  body('area')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Area must be a positive number'),
  body('amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Yield amount must be a positive number'),
  body('unit')
    .optional()
    .isIn(['kg', 'quintal', 'ton', 'liters', 'pieces', 'bags'])
    .withMessage('Please select a valid unit'),
  body('pricePerUnit')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price per unit must be a positive number')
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

    // If both dates are provided, validate harvest date is after planting date
    if (req.body.plantingDate && req.body.harvestDate) {
      if (new Date(req.body.harvestDate) <= new Date(req.body.plantingDate)) {
        return res.status(400).json({
          success: false,
          message: 'Harvest date must be after planting date'
        });
      }
    }

    const yieldData = await Yield.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!yieldData) {
      return res.status(404).json({
        success: false,
        message: 'Yield not found'
      });
    }

    res.json({
      success: true,
      message: 'Yield updated successfully',
      data: { yield: yieldData }
    });
  } catch (error) {
    console.error('Update yield error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid yield ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error updating yield',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Delete yield
// @route   DELETE /api/yields/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const yieldData = await Yield.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!yieldData) {
      return res.status(404).json({
        success: false,
        message: 'Yield not found'
      });
    }

    res.json({
      success: true,
      message: 'Yield deleted successfully'
    });
  } catch (error) {
    console.error('Delete yield error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid yield ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error deleting yield',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get yield statistics
// @route   GET /api/yields/stats/summary
// @access  Private
router.get('/stats/summary', async (req, res) => {
  try {
    const userId = req.user._id;

    // Get total yield value and amount
    const totalStats = await Yield.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalValue: { $sum: '$totalValue' },
          totalAmount: { $sum: '$amount' },
          totalArea: { $sum: '$area' },
          avgYieldPerArea: { $avg: '$yieldPerArea' }
        }
      }
    ]);

    // Get yields by crop
    const yieldsByCrop = await Yield.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$crop',
          totalValue: { $sum: '$totalValue' },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalValue: -1 } }
    ]);

    // Get yields by season
    const yieldsBySeason = await Yield.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$season',
          totalValue: { $sum: '$totalValue' },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent yields (last 5)
    const recentYields = await Yield.find({ user: userId })
      .sort({ harvestDate: -1 })
      .limit(5)
      .select('crop amount totalValue harvestDate field season');

    res.json({
      success: true,
      data: {
        totalStats: totalStats[0] || {
          totalValue: 0,
          totalAmount: 0,
          totalArea: 0,
          avgYieldPerArea: 0
        },
        yieldsByCrop,
        yieldsBySeason,
        recentYields,
        totalRecords: await Yield.countDocuments({ user: userId })
      }
    });
  } catch (error) {
    console.error('Get yield stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching yield statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

export default router;
