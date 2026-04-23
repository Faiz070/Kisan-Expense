import express from 'express';
import { query, validationResult } from 'express-validator';
import Expense from '../models/Expense.js';
import Yield from '../models/Yield.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Generate expense report
// @route   GET /api/reports/expenses
// @access  Private
router.get('/expenses', [
  query('format').optional().isIn(['json', 'summary']),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('type').optional().isIn(['seeds', 'fertilizer', 'pesticides', 'labor', 'machinery', 'fuel', 'irrigation', 'transport', 'storage', 'marketing', 'other']),
  query('category').optional().isIn(['input', 'operational', 'maintenance', 'marketing', 'other']),
  query('field').optional().trim(),
  query('crop').optional().trim(),
  query('season').optional().isIn(['kharif', 'rabi', 'zaid', 'annual'])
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
      format = 'json',
      startDate,
      endDate,
      type,
      category,
      field,
      crop,
      season
    } = req.query;

    const userId = req.user._id;

    // Build filter
    const filter = { user: userId };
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

    if (format === 'summary') {
      // Generate summary report
      const summary = await Expense.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
            avgAmount: { $avg: '$amount' },
            minAmount: { $min: '$amount' },
            maxAmount: { $max: '$amount' }
          }
        }
      ]);

      // Breakdown by type
      const byType = await Expense.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$type',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
            avgAmount: { $avg: '$amount' }
          }
        },
        { $sort: { totalAmount: -1 } }
      ]);

      // Breakdown by category
      const byCategory = await Expense.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$category',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        }
      ]);

      res.json({
        success: true,
        data: {
          reportType: 'Expense Summary',
          generatedAt: new Date(),
          filters: { startDate, endDate, type, category, field, crop, season },
          summary: summary[0] || {
            totalAmount: 0,
            count: 0,
            avgAmount: 0,
            minAmount: 0,
            maxAmount: 0
          },
          breakdownByType: byType,
          breakdownByCategory: byCategory
        }
      });
    } else {
      // Generate detailed report
      const expenses = await Expense.find(filter)
        .sort({ date: -1 })
        .populate('user', 'name farmName');

      res.json({
        success: true,
        data: {
          reportType: 'Expense Details',
          generatedAt: new Date(),
          filters: { startDate, endDate, type, category, field, crop, season },
          expenses,
          totalRecords: expenses.length,
          totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0)
        }
      });
    }
  } catch (error) {
    console.error('Generate expense report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating expense report',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Generate yield report
// @route   GET /api/reports/yields
// @access  Private
router.get('/yields', [
  query('format').optional().isIn(['json', 'summary']),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('crop').optional().trim(),
  query('field').optional().trim(),
  query('season').optional().isIn(['kharif', 'rabi', 'zaid', 'annual']),
  query('quality').optional().isIn(['premium', 'grade_a', 'grade_b', 'grade_c', 'reject'])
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
      format = 'json',
      startDate,
      endDate,
      crop,
      field,
      season,
      quality
    } = req.query;

    const userId = req.user._id;

    // Build filter
    const filter = { user: userId };
    if (crop) filter.crop = new RegExp(crop, 'i');
    if (field) filter.field = new RegExp(field, 'i');
    if (season) filter.season = season;
    if (quality) filter.quality = quality;

    if (startDate || endDate) {
      filter.harvestDate = {};
      if (startDate) filter.harvestDate.$gte = new Date(startDate);
      if (endDate) filter.harvestDate.$lte = new Date(endDate);
    }

    if (format === 'summary') {
      // Generate summary report
      const summary = await Yield.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            totalValue: { $sum: '$totalValue' },
            totalArea: { $sum: '$area' },
            avgYieldPerArea: { $avg: '$yieldPerArea' },
            count: { $sum: 1 }
          }
        }
      ]);

      // Breakdown by crop
      const byCrop = await Yield.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$crop',
            totalAmount: { $sum: '$amount' },
            totalValue: { $sum: '$totalValue' },
            totalArea: { $sum: '$area' },
            count: { $sum: 1 }
          }
        },
        { $sort: { totalValue: -1 } }
      ]);

      // Breakdown by season
      const bySeason = await Yield.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$season',
            totalAmount: { $sum: '$amount' },
            totalValue: { $sum: '$totalValue' },
            count: { $sum: 1 }
          }
        }
      ]);

      res.json({
        success: true,
        data: {
          reportType: 'Yield Summary',
          generatedAt: new Date(),
          filters: { startDate, endDate, crop, field, season, quality },
          summary: summary[0] || {
            totalAmount: 0,
            totalValue: 0,
            totalArea: 0,
            avgYieldPerArea: 0,
            count: 0
          },
          breakdownByCrop: byCrop,
          breakdownBySeason: bySeason
        }
      });
    } else {
      // Generate detailed report
      const yields = await Yield.find(filter)
        .sort({ harvestDate: -1 })
        .populate('user', 'name farmName');

      res.json({
        success: true,
        data: {
          reportType: 'Yield Details',
          generatedAt: new Date(),
          filters: { startDate, endDate, crop, field, season, quality },
          yields,
          totalRecords: yields.length,
          totalAmount: yields.reduce((sum, yld) => sum + yld.amount, 0),
          totalValue: yields.reduce((sum, yld) => sum + yld.totalValue, 0)
        }
      });
    }
  } catch (error) {
    console.error('Generate yield report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating yield report',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Generate comprehensive report
// @route   GET /api/reports/comprehensive
// @access  Private
router.get('/comprehensive', [
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('season').optional().isIn(['kharif', 'rabi', 'zaid', 'annual']),
  query('field').optional().trim(),
  query('crop').optional().trim()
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

    const { startDate, endDate, season, field, crop } = req.query;
    const userId = req.user._id;

    // Build base filter
    const baseFilter = { user: userId };
    if (season) baseFilter.season = season;
    if (field) baseFilter.field = new RegExp(field, 'i');
    if (crop) baseFilter.crop = new RegExp(crop, 'i');

    // Date filters
    const expenseFilter = { ...baseFilter };
    const yieldFilter = { ...baseFilter };

    if (startDate || endDate) {
      expenseFilter.date = {};
      yieldFilter.harvestDate = {};
      if (startDate) {
        expenseFilter.date.$gte = new Date(startDate);
        yieldFilter.harvestDate.$gte = new Date(startDate);
      }
      if (endDate) {
        expenseFilter.date.$lte = new Date(endDate);
        yieldFilter.harvestDate.$lte = new Date(endDate);
      }
    }

    // Get expense summary
    const expenseSummary = await Expense.aggregate([
      { $match: expenseFilter },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get yield summary
    const yieldSummary = await Yield.aggregate([
      { $match: yieldFilter },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalValue: { $sum: '$totalValue' },
          totalArea: { $sum: '$area' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get profit analysis
    const profitAnalysis = await getProfitAnalysis(userId, expenseFilter, yieldFilter);

    // Get top expenses by type
    const topExpenses = await Expense.aggregate([
      { $match: expenseFilter },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: 5 }
    ]);

    // Get top crops by revenue
    const topCrops = await Yield.aggregate([
      { $match: yieldFilter },
      {
        $group: {
          _id: '$crop',
          totalValue: { $sum: '$totalValue' },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalValue: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        reportType: 'Comprehensive Farm Report',
        generatedAt: new Date(),
        user: {
          name: req.user.name,
          farmName: req.user.farmName
        },
        filters: { startDate, endDate, season, field, crop },
        summary: {
          totalExpenses: expenseSummary[0]?.totalAmount || 0,
          totalRevenue: yieldSummary[0]?.totalValue || 0,
          netProfit: (yieldSummary[0]?.totalValue || 0) - (expenseSummary[0]?.totalAmount || 0),
          totalArea: yieldSummary[0]?.totalArea || 0,
          expenseRecords: expenseSummary[0]?.count || 0,
          yieldRecords: yieldSummary[0]?.count || 0
        },
        profitAnalysis,
        topExpenses,
        topCrops
      }
    });
  } catch (error) {
    console.error('Generate comprehensive report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating comprehensive report',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Helper function for profit analysis in comprehensive report
async function getProfitAnalysis(userId, expenseFilter, yieldFilter) {
  // Get expenses by crop
  const expensesByCrop = await Expense.aggregate([
    { $match: expenseFilter },
    {
      $group: {
        _id: '$crop',
        totalCost: { $sum: '$amount' }
      }
    }
  ]);

  // Get revenue by crop
  const revenueByCrop = await Yield.aggregate([
    { $match: yieldFilter },
    {
      $group: {
        _id: '$crop',
        totalRevenue: { $sum: '$totalValue' },
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);

  // Combine data
  const cropProfits = [];
  const cropMap = new Map();

  expensesByCrop.forEach(exp => {
    cropMap.set(exp._id, { cost: exp.totalCost, revenue: 0, amount: 0 });
  });

  revenueByCrop.forEach(rev => {
    if (cropMap.has(rev._id)) {
      const existing = cropMap.get(rev._id);
      existing.revenue = rev.totalRevenue;
      existing.amount = rev.totalAmount;
    } else {
      cropMap.set(rev._id, { cost: 0, revenue: rev.totalRevenue, amount: rev.totalAmount });
    }
  });

  cropMap.forEach((data, crop) => {
    cropProfits.push({
      crop,
      totalCost: data.cost,
      totalRevenue: data.revenue,
      totalAmount: data.amount,
      profit: data.revenue - data.cost,
      roi: data.cost > 0 ? ((data.revenue - data.cost) / data.cost) * 100 : 0
    });
  });

  return cropProfits.sort((a, b) => b.profit - a.profit);
}

export default router;
