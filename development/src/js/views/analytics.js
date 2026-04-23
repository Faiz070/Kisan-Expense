import { apiService } from '../services/api.js';
import { showToast } from '../utils/toast.js';
import { storage } from '../utils/storage.js';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

let costVsYieldChart = null;
let expenseBreakdownChart = null;

export async function renderAnalytics(container) {
  container.innerHTML = `
    <div class="mb-6">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">Analytics & Visualization</h2>
      <p class="text-gray-600">Visualize cost vs yield and expense breakdowns</p>
    </div>

    <div class="mb-6 flex flex-wrap gap-4 items-center">
      <select id="filter-season" class="input w-auto">
        <option value="">All Seasons</option>
      </select>
      <select id="filter-field" class="input w-auto">
        <option value="">All Fields</option>
      </select>
      <select id="filter-crop" class="input w-auto">
        <option value="">All Crops</option>
      </select>
      <button id="update-charts" class="btn btn-primary">Update Charts</button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <div class="card">
        <h3 class="text-xl font-bold mb-4">Cost vs Yield</h3>
        <canvas id="cost-yield-chart"></canvas>
      </div>
      <div class="card">
        <h3 class="text-xl font-bold mb-4">Expense Breakdown</h3>
        <canvas id="expense-breakdown-chart"></canvas>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card">
        <h3 class="text-xl font-bold mb-4">Revenue Trend</h3>
        <canvas id="revenue-trend-chart"></canvas>
      </div>
      <div class="card">
        <h3 class="text-xl font-bold mb-4">Profit Margin by Crop</h3>
        <canvas id="profit-margin-chart"></canvas>
      </div>
    </div>
  `;

  setupEventListeners();
  loadFilterOptions();
  await loadCharts();
}

function setupEventListeners() {
  document.getElementById('update-charts').addEventListener('click', loadCharts);
  
  ['filter-season', 'filter-field', 'filter-crop'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('change', loadCharts);
    }
  });
}

async function loadCharts() {
  try {
    const filters = getFilters();
    
    const [expenses, yields] = await Promise.all([
      apiService.getExpenses(filters).catch(() => storage.get('expenses', [])),
      apiService.getYields(filters).catch(() => storage.get('yields', [])),
    ]);

    renderCostVsYieldChart(expenses, yields);
    renderExpenseBreakdownChart(expenses);
    renderRevenueTrendChart(yields);
    renderProfitMarginChart(expenses, yields);
    
  } catch (error) {
    console.error('Error loading charts:', error);
    showToast('Failed to load analytics', 'error');
  }
}

function renderCostVsYieldChart(expenses, yields) {
  const ctx = document.getElementById('cost-yield-chart');
  if (!ctx) return;

  // Destroy existing chart
  if (costVsYieldChart) {
    costVsYieldChart.destroy();
  }

  // Group by field/crop/season
  const dataMap = {};
  
  expenses.forEach(exp => {
    const key = `${exp.field || 'Unknown'}-${exp.crop || 'Unknown'}`;
    if (!dataMap[key]) {
      dataMap[key] = { cost: 0, yield: 0 };
    }
    dataMap[key].cost += exp.quantity * exp.unitPrice;
  });
  
  yields.forEach(y => {
    const key = `${y.field || 'Unknown'}-${y.crop || 'Unknown'}`;
    if (!dataMap[key]) {
      dataMap[key] = { cost: 0, yield: 0 };
    }
    dataMap[key].yield += y.amount;
  });

  const labels = Object.keys(dataMap);
  const costData = labels.map(key => dataMap[key].cost);
  const yieldData = labels.map(key => dataMap[key].yield);

  costVsYieldChart = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Cost vs Yield',
          data: labels.map((key, i) => ({
            x: costData[i],
            y: yieldData[i],
            label: key,
          })),
          backgroundColor: 'rgba(14, 165, 233, 0.5)',
          borderColor: 'rgba(14, 165, 233, 1)',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const point = context.raw;
              return `${point.label}: Cost $${point.x.toFixed(2)}, Yield ${point.y.toFixed(2)}`;
            },
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Total Cost ($)',
          },
        },
        y: {
          title: {
            display: true,
            text: 'Total Yield',
          },
        },
      },
    },
  });
}

function renderExpenseBreakdownChart(expenses) {
  const ctx = document.getElementById('expense-breakdown-chart');
  if (!ctx) return;

  if (expenseBreakdownChart) {
    expenseBreakdownChart.destroy();
  }

  const expenseTypes = ['fertilizer', 'seed', 'fuel', 'labor', 'pesticides'];
  const expenseTotals = {};

  expenseTypes.forEach(type => {
    expenseTotals[type] = expenses
      .filter(e => e.type === type)
      .reduce((sum, e) => sum + (e.quantity * e.unitPrice), 0);
  });

  expenseBreakdownChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: expenseTypes.map(t => t.charAt(0).toUpperCase() + t.slice(1)),
      datasets: [{
        data: expenseTypes.map(t => expenseTotals[t]),
        backgroundColor: [
          'rgba(14, 165, 233, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(168, 85, 247, 0.8)',
        ],
        borderWidth: 2,
        borderColor: '#fff',
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const label = context.label || '';
              const value = context.parsed || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${label}: $${value.toFixed(2)} (${percentage}%)`;
            },
          },
        },
      },
    },
  });
}

function renderRevenueTrendChart(yields) {
  const ctx = document.getElementById('revenue-trend-chart');
  if (!ctx) return;

  // Group by month
  const monthlyRevenue = {};
  
  yields.forEach(y => {
    const date = new Date(y.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!monthlyRevenue[monthKey]) {
      monthlyRevenue[monthKey] = 0;
    }
    monthlyRevenue[monthKey] += y.amount * y.pricePerUnit;
  });

  const labels = Object.keys(monthlyRevenue).sort();
  const data = labels.map(key => monthlyRevenue[key]);

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels.map(l => {
        const [year, month] = l.split('-');
        return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }),
      datasets: [{
        label: 'Revenue',
        data: data,
        borderColor: 'rgba(34, 197, 94, 1)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
        fill: true,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `$${value.toFixed(0)}`,
          },
        },
      },
    },
  });
}

function renderProfitMarginChart(expenses, yields) {
  const ctx = document.getElementById('profit-margin-chart');
  if (!ctx) return;

  // Calculate profit margin by crop
  const cropData = {};
  
  expenses.forEach(exp => {
    const crop = exp.crop || 'Unknown';
    if (!cropData[crop]) {
      cropData[crop] = { expenses: 0, revenue: 0 };
    }
    cropData[crop].expenses += exp.quantity * exp.unitPrice;
  });
  
  yields.forEach(y => {
    const crop = y.crop || 'Unknown';
    if (!cropData[crop]) {
      cropData[crop] = { expenses: 0, revenue: 0 };
    }
    cropData[crop].revenue += y.amount * y.pricePerUnit;
  });

  const crops = Object.keys(cropData);
  const margins = crops.map(crop => {
    const data = cropData[crop];
    const profit = data.revenue - data.expenses;
    return data.revenue > 0 ? (profit / data.revenue) * 100 : 0;
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: crops,
      datasets: [{
        label: 'Profit Margin (%)',
        data: margins,
        backgroundColor: margins.map(m => m >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'),
        borderColor: margins.map(m => m >= 0 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)'),
        borderWidth: 1,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `${value.toFixed(1)}%`,
          },
        },
      },
    },
  });
}

function getFilters() {
  return {
    season: document.getElementById('filter-season')?.value || '',
    field: document.getElementById('filter-field')?.value || '',
    crop: document.getElementById('filter-crop')?.value || '',
  };
}

async function loadFilterOptions() {
  try {
    const [seasons, fields, crops] = await Promise.all([
      apiService.getSeasons().catch(() => []),
      apiService.getFields().catch(() => []),
      apiService.getCrops().catch(() => []),
    ]);

    const seasonSelect = document.getElementById('filter-season');
    const fieldSelect = document.getElementById('filter-field');
    const cropSelect = document.getElementById('filter-crop');

    if (seasonSelect && seasons.length > 0) {
      seasons.forEach(season => {
        const option = document.createElement('option');
        option.value = season;
        option.textContent = season;
        seasonSelect.appendChild(option);
      });
    }

    if (fieldSelect && fields.length > 0) {
      fields.forEach(field => {
        const option = document.createElement('option');
        option.value = field;
        option.textContent = field;
        fieldSelect.appendChild(option);
      });
    }

    if (cropSelect && crops.length > 0) {
      crops.forEach(crop => {
        const option = document.createElement('option');
        option.value = crop;
        option.textContent = crop;
        cropSelect.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Error loading filter options:', error);
  }
}
