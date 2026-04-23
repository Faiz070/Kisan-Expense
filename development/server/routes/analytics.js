import express from 'express';
import { query, validationResult } from 'express-validator';
import Expense from '../models/Expense.js';
import Yield from '../models/Yield.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Get analytics data
// @route   GET /api/analytics
// @access  Private
router.get('/', [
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

    // Build filter
    const filter = { user: userId };
    if (season) filter.season = season;
    if (field) filter.field = new RegExp(field, 'i');
    if (crop) filter.crop = new RegExp(crop, 'i');

    // Date filter for expenses
    const expenseFilter = { ...filter };
    if (startDate || endDate) {
      expenseFilter.date = {};
      if (startDate) expenseFilter.date.$gte = new Date(startDate);
      if (endDate) expenseFilter.date.$lte = new Date(endDate);
    }

    // Date filter for yields (using harvest date)
    const yieldFilter = { ...filter };
    if (startDate || endDate) {
      yieldFilter.harvestDate = {};
      if (startDate) yieldFilter.harvestDate.$gte = new Date(startDate);
      if (endDate) yieldFilter.harvestDate.$lte = new Date(endDate);
    }

    // Get cost vs yield scatter plot data
    const costVsYieldData = await getCostVsYieldData(userId, expenseFilter, yieldFilter);

    // Get expense breakdown by type
    const expenseBreakdown = await getExpenseBreakdown(userId, expenseFilter);

    // Get revenue trends over time
    const revenueTrends = await getRevenueTrends(userId, yieldFilter);

    // Get profit margins by crop
    const profitMargins = await getProfitMarginsByCrop(userId, expenseFilter, yieldFilter);

    // Get seasonal performance
    const seasonalPerformance = await getSeasonalPerformance(userId, expenseFilter, yieldFilter);

    res.json({
      success: true,
      data: {
        costVsYieldData,
        expenseBreakdown,
        revenueTrends,
        profitMargins,
        seasonalPerformance,
        filters: { startDate, endDate, season, field, crop }
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching analytics data',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Helper function to get cost vs yield scatter plot data
async function getCostVsYieldData(userId, expenseFilter, yieldFilter) {
  // Get expenses grouped by crop/field combination
  const expensesGrouped = await Expense.aggregate([
    { $match: { ...expenseFilter, user: userId } },
    {
      $group: {
        _id: { crop: '$crop', field: '$field' },
        totalCost: { $sum: '$amount' }
      }
    }
  ]);

  // Get yields grouped by crop/field combination
  const yieldsGrouped = await Yield.aggregate([
    { $match: { ...yieldFilter, user: userId } },
    {
      $group: {
        _id: { crop: '$crop', field: '$field' },
        totalYield: { $sum: '$amount' },
        totalRevenue: { $sum: '$totalValue' }
      }
    }
  ]);

  // Combine data
  const combinedData = [];

  // Create a map for quick lookup
  const expenseMap = new Map();
  expensesGrouped.forEach(exp => {
    const key = `${exp._id.crop}-${exp._id.field}`;
    expenseMap.set(key, exp.totalCost);
  });

  yieldsGrouped.forEach(yieldData => {
    const key = `${yieldData._id.crop}-${yieldData._id.field}`;
    const cost = expenseMap.get(key) || 0;

    combinedData.push({
      crop: yieldData._id.crop,
      field: yieldData._id.field,
      totalCost: cost,
      totalYield: yieldData.totalYield,
      totalRevenue: yieldData.totalRevenue,
      profit: yieldData.totalRevenue - cost
    });
  });

  return combinedData;
}

// Helper function to get expense breakdown by type
async function getExpenseBreakdown(userId, expenseFilter) {
  const breakdown = await Expense.aggregate([
    { $match: { ...expenseFilter, user: userId } },
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { totalAmount: -1 } }
  ]);

  return breakdown.map(item => ({
    type: item._id,
    amount: item.totalAmount,
    count: item.count,
    percentage: 0 // Will be calculated on frontend
  }));
}

// Helper function to get revenue trends over time
async function getRevenueTrends(userId, yieldFilter) {
  const trends = await Yield.aggregate([
    { $match: { ...yieldFilter, user: userId } },
    {
      $group: {
        _id: {
          year: { $year: '$harvestDate' },
          month: { $month: '$harvestDate' }
        },
        totalRevenue: { $sum: '$totalValue' },
        totalYield: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  return trends.map(item => ({
    period: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
    month: item._id.month,
    year: item._id.year,
    revenue: item.totalRevenue,
    yield: item.totalYield,
    count: item.count
  }));
}

// Helper function to get profit margins by crop
async function getProfitMarginsByCrop(userId, expenseFilter, yieldFilter) {
  // Get expenses by crop
  const expensesByCrop = await Expense.aggregate([
    { $match: { ...expenseFilter, user: userId } },
    {
      $group: {
        _id: '$crop',
        totalCost: { $sum: '$amount' }
      }
    }
  ]);

  // Get revenue by crop
  const revenueByCrop = await Yield.aggregate([
    { $match: { ...yieldFilter, user: userId } },
    {
      $group: {
        _id: '$crop',
        totalRevenue: { $sum: '$totalValue' }
      }
    }
  ]);

  // Combine data
  const cropMap = new Map();

  expensesByCrop.forEach(exp => {
    cropMap.set(exp._id, { cost: exp.totalCost, revenue: 0 });
  });

  revenueByCrop.forEach(rev => {
    if (cropMap.has(rev._id)) {
      cropMap.get(rev._id).revenue = rev.totalRevenue;
    } else {
      cropMap.set(rev._id, { cost: 0, revenue: rev.totalRevenue });
    }
  });

  return Array.from(cropMap.entries()).map(([crop, data]) => ({
    crop,
    totalCost: data.cost,
    totalRevenue: data.revenue,
    profit: data.revenue - data.cost,
    margin: data.cost > 0 ? ((data.revenue - data.cost) / data.cost) * 100 : 0
  })).sort((a, b) => b.profit - a.profit);
}

// Helper function to get seasonal performance
async function getSeasonalPerformance(userId, expenseFilter, yieldFilter) {
  // Get expenses by season
  const expensesBySeason = await Expense.aggregate([
    { $match: { ...expenseFilter, user: userId } },
    {
      $group: {
        _id: '$season',
        totalCost: { $sum: '$amount' }
      }
    }
  ]);

  // Get yields by season
  const yieldsBySeason = await Yield.aggregate([
    { $match: { ...yieldFilter, user: userId } },
    {
      $group: {
        _id: '$season',
        totalRevenue: { $sum: '$totalValue' },
        totalYield: { $sum: '$amount' }
      }
    }
  ]);

  // Combine data
  const seasons = ['kharif', 'rabi', 'zaid', 'annual'];
  return seasons.map(season => {
    const expense = expensesBySeason.find(e => e._id === season) || { totalCost: 0 };
    const yieldData = yieldsBySeason.find(y => y._id === season) || { totalRevenue: 0, totalYield: 0 };

    return {
      season,
      totalCost: expense.totalCost,
      totalRevenue: yieldData.totalRevenue,
      totalYield: yieldData.totalYield,
      profit: yieldData.totalRevenue - expense.totalCost,
      roi: expense.totalCost > 0 ? ((yieldData.totalRevenue - expense.totalCost) / expense.totalCost) * 100 : 0
    };
  });
}

export default router;
