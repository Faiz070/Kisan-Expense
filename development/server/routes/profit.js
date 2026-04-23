import express from 'express';
import { query, validationResult } from 'express-validator';
import Expense from '../models/Expense.js';
import Yield from '../models/Yield.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Get profit analysis
// @route   GET /api/profit
// @access  Private
router.get('/', [
  query('groupBy').optional().isIn(['season', 'field', 'crop', 'month', 'year']),
  query('season').optional().isIn(['kharif', 'rabi', 'zaid', 'annual']),
  query('field').optional().trim(),
  query('crop').optional().trim(),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601()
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
      groupBy = 'season',
      season,
      field,
      crop,
      startDate,
      endDate
    } = req.query;

    const userId = req.user._id;

    // Build base filter
    const baseFilter = { user: userId };
    if (season) baseFilter.season = season;
    if (field) baseFilter.field = new RegExp(field, 'i');
    if (crop) baseFilter.crop = new RegExp(crop, 'i');

    // Date filter
    if (startDate || endDate) {
      if (groupBy === 'season' || groupBy === 'field' || groupBy === 'crop') {
        // For seasonal/field/crop grouping, use expense date
        baseFilter.date = {};
        if (startDate) baseFilter.date.$gte = new Date(startDate);
        if (endDate) baseFilter.date.$lte = new Date(endDate);
      }
    }

    let profitData = [];

    switch (groupBy) {
      case 'season':
        profitData = await getProfitBySeason(userId, baseFilter);
        break;
      case 'field':
        profitData = await getProfitByField(userId, baseFilter);
        break;
      case 'crop':
        profitData = await getProfitByCrop(userId, baseFilter);
        break;
      case 'month':
        profitData = await getProfitByMonth(userId, startDate, endDate);
        break;
      case 'year':
        profitData = await getProfitByYear(userId, startDate, endDate);
        break;
      default:
        profitData = await getProfitBySeason(userId, baseFilter);
    }

    // Calculate totals
    const totals = profitData.reduce((acc, item) => ({
      totalExpenses: acc.totalExpenses + item.totalExpenses,
      totalRevenue: acc.totalRevenue + item.totalRevenue,
      netProfit: acc.netProfit + item.netProfit
    }), { totalExpenses: 0, totalRevenue: 0, netProfit: 0 });

    res.json({
      success: true,
      data: {
        profitData,
        totals,
        groupBy,
        filters: { season, field, crop, startDate, endDate }
      }
    });
  } catch (error) {
    console.error('Get profit analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profit analysis',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Helper function to get profit by season
async function getProfitBySeason(userId, baseFilter) {
  // Get expenses by season
  const expensesBySeason = await Expense.aggregate([
    { $match: { ...baseFilter, user: userId } },
    {
      $group: {
        _id: '$season',
        totalExpenses: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Get yields by season
  const yieldsBySeason = await Yield.aggregate([
    { $match: { ...baseFilter, user: userId } },
    {
      $group: {
        _id: '$season',
        totalRevenue: { $sum: '$totalValue' },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Combine data
  const seasons = ['kharif', 'rabi', 'zaid', 'annual'];
  return seasons.map(season => {
    const expense = expensesBySeason.find(e => e._id === season) || { totalExpenses: 0, count: 0 };
    const yieldData = yieldsBySeason.find(y => y._id === season) || { totalRevenue: 0, totalAmount: 0, count: 0 };

    return {
      group: season,
      totalExpenses: expense.totalExpenses,
      totalRevenue: yieldData.totalRevenue,
      netProfit: yieldData.totalRevenue - expense.totalExpenses,
      expenseRecords: expense.count,
      yieldRecords: yieldData.count,
      totalYield: yieldData.totalAmount
    };
  });
}

// Helper function to get profit by field
async function getProfitByField(userId, baseFilter) {
  // Get expenses by field
  const expensesByField = await Expense.aggregate([
    { $match: { ...baseFilter, user: userId } },
    {
      $group: {
        _id: '$field',
        totalExpenses: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Get yields by field
  const yieldsByField = await Yield.aggregate([
    { $match: { ...baseFilter, user: userId } },
    {
      $group: {
        _id: '$field',
        totalRevenue: { $sum: '$totalValue' },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Combine data
  const allFields = [...new Set([
    ...expensesByField.map(e => e._id),
    ...yieldsByField.map(y => y._id)
  ])];

  return allFields.map(field => {
    const expense = expensesByField.find(e => e._id === field) || { totalExpenses: 0, count: 0 };
    const yieldData = yieldsByField.find(y => y._id === field) || { totalRevenue: 0, totalAmount: 0, count: 0 };

    return {
      group: field,
      totalExpenses: expense.totalExpenses,
      totalRevenue: yieldData.totalRevenue,
      netProfit: yieldData.totalRevenue - expense.totalExpenses,
      expenseRecords: expense.count,
      yieldRecords: yieldData.count,
      totalYield: yieldData.totalAmount
    };
  }).sort((a, b) => b.netProfit - a.netProfit);
}

// Helper function to get profit by crop
async function getProfitByCrop(userId, baseFilter) {
  // Get expenses by crop
  const expensesByCrop = await Expense.aggregate([
    { $match: { ...baseFilter, user: userId } },
    {
      $group: {
        _id: '$crop',
        totalExpenses: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Get yields by crop
  const yieldsByCrop = await Yield.aggregate([
    { $match: { ...baseFilter, user: userId } },
    {
      $group: {
        _id: '$crop',
        totalRevenue: { $sum: '$totalValue' },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Combine data
  const allCrops = [...new Set([
    ...expensesByCrop.map(e => e._id),
    ...yieldsByCrop.map(y => y._id)
  ])];

  return allCrops.map(crop => {
    const expense = expensesByCrop.find(e => e._id === crop) || { totalExpenses: 0, count: 0 };
    const yieldData = yieldsByCrop.find(y => y._id === crop) || { totalRevenue: 0, totalAmount: 0, count: 0 };

    return {
      group: crop,
      totalExpenses: expense.totalExpenses,
      totalRevenue: yieldData.totalRevenue,
      netProfit: yieldData.totalRevenue - expense.totalExpenses,
      expenseRecords: expense.count,
      yieldRecords: yieldData.count,
      totalYield: yieldData.totalAmount
    };
  }).sort((a, b) => b.netProfit - a.netProfit);
}

// Helper function to get profit by month
async function getProfitByMonth(userId, startDate, endDate) {
  const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), 0, 1);
  const end = endDate ? new Date(endDate) : new Date();

  // Get expenses by month
  const expensesByMonth = await Expense.aggregate([
    {
      $match: {
        user: userId,
        date: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' }
        },
        totalExpenses: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Get yields by month (using harvest date)
  const yieldsByMonth = await Yield.aggregate([
    {
      $match: {
        user: userId,
        harvestDate: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$harvestDate' },
          month: { $month: '$harvestDate' }
        },
        totalRevenue: { $sum: '$totalValue' },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Generate all months in range
  const months = [];
  const current = new Date(start);
  while (current <= end) {
    months.push({
      year: current.getFullYear(),
      month: current.getMonth() + 1,
      label: current.toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })
    });
    current.setMonth(current.getMonth() + 1);
  }

  return months.map(({ year, month, label }) => {
    const expense = expensesByMonth.find(e => e._id.year === year && e._id.month === month) || { totalExpenses: 0, count: 0 };
    const yieldData = yieldsByMonth.find(y => y._id.year === year && y._id.month === month) || { totalRevenue: 0, totalAmount: 0, count: 0 };

    return {
      group: label,
      totalExpenses: expense.totalExpenses,
      totalRevenue: yieldData.totalRevenue,
      netProfit: yieldData.totalRevenue - expense.totalExpenses,
      expenseRecords: expense.count,
      yieldRecords: yieldData.count,
      totalYield: yieldData.totalAmount
    };
  });
}

// Helper function to get profit by year
async function getProfitByYear(userId, startDate, endDate) {
  const startYear = startDate ? new Date(startDate).getFullYear() : new Date().getFullYear() - 2;
  const endYear = endDate ? new Date(endDate).getFullYear() : new Date().getFullYear();

  // Get expenses by year
  const expensesByYear = await Expense.aggregate([
    {
      $match: {
        user: userId,
        date: {
          $gte: new Date(startYear, 0, 1),
          $lte: new Date(endYear, 11, 31)
        }
      }
    },
    {
      $group: {
        _id: { $year: '$date' },
        totalExpenses: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id': 1 } }
  ]);

  // Get yields by year
  const yieldsByYear = await Yield.aggregate([
    {
      $match: {
        user: userId,
        harvestDate: {
          $gte: new Date(startYear, 0, 1),
          $lte: new Date(endYear, 11, 31)
        }
      }
    },
    {
      $group: {
        _id: { $year: '$harvestDate' },
        totalRevenue: { $sum: '$totalValue' },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id': 1 } }
  ]);

  // Generate years array
  const years = [];
  for (let year = startYear; year <= endYear; year++) {
    years.push(year);
  }

  return years.map(year => {
    const expense = expensesByYear.find(e => e._id === year) || { totalExpenses: 0, count: 0 };
    const yieldData = yieldsByYear.find(y => y._id === year) || { totalRevenue: 0, totalAmount: 0, count: 0 };

    return {
      group: year.toString(),
      totalExpenses: expense.totalExpenses,
      totalRevenue: yieldData.totalRevenue,
      netProfit: yieldData.totalRevenue - expense.totalExpenses,
      expenseRecords: expense.count,
      yieldRecords: yieldData.count,
      totalYield: yieldData.totalAmount
    };
  });
}

export default router;
