import { apiService } from '../services/api.js';
import { showToast } from '../utils/toast.js';
import { formatters } from '../utils/formatters.js';
import { storage } from '../utils/storage.js';

export async function renderProfit(container) {
  container.innerHTML = `
    <div class="mb-6">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">Net Profit Analysis</h2>
      <p class="text-gray-600">Calculate and analyze net profit by season, field, or crop</p>
    </div>

    <div class="mb-6 flex flex-wrap gap-4 items-center">
      <select id="group-by" class="input w-auto">
        <option value="season">Group by Season</option>
        <option value="field">Group by Field</option>
        <option value="crop">Group by Crop</option>
      </select>
      <select id="filter-season" class="input w-auto">
        <option value="">All Seasons</option>
      </select>
      <select id="filter-field" class="input w-auto">
        <option value="">All Fields</option>
      </select>
      <select id="filter-crop" class="input w-auto">
        <option value="">All Crops</option>
      </select>
      <button id="calculate-profit" class="btn btn-primary">Calculate Profit</button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <div class="card bg-green-50">
        <p class="text-sm text-gray-600 mb-1">Total Revenue</p>
        <p id="total-revenue" class="text-3xl font-bold text-green-600">${formatters.currency(0)}</p>
      </div>
      <div class="card bg-red-50">
        <p class="text-sm text-gray-600 mb-1">Total Expenses</p>
        <p id="total-expenses" class="text-3xl font-bold text-red-600">${formatters.currency(0)}</p>
      </div>
      <div class="card bg-primary-50">
        <p class="text-sm text-gray-600 mb-1">Net Profit</p>
        <p id="net-profit" class="text-3xl font-bold text-primary-600">${formatters.currency(0)}</p>
      </div>
    </div>

    <div class="card">
      <h3 class="text-xl font-bold mb-4">Profit Breakdown</h3>
      <div id="profit-table-container" class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th id="group-header">Season</th>
              <th>Revenue</th>
              <th>Expenses</th>
              <th>Net Profit</th>
              <th>Profit Margin</th>
            </tr>
          </thead>
          <tbody id="profit-tbody">
            <tr>
              <td colspan="5" class="text-center py-8 text-gray-500">Select filters and click "Calculate Profit" to see results</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  setupEventListeners();
  loadFilterOptions();
}

function setupEventListeners() {
  document.getElementById('calculate-profit').addEventListener('click', calculateProfit);
  document.getElementById('group-by').addEventListener('change', updateGroupHeader);
}

function updateGroupHeader() {
  const groupBy = document.getElementById('group-by').value;
  const header = document.getElementById('group-header');
  const labels = {
    season: 'Season',
    field: 'Field',
    crop: 'Crop',
  };
  header.textContent = labels[groupBy] || 'Group';
}

async function calculateProfit() {
  try {
    const filters = getFilters();
    const groupBy = document.getElementById('group-by').value;
    
    // Get data from API or local storage
    const [expenses, yields] = await Promise.all([
      apiService.getExpenses(filters).catch(() => storage.get('expenses', [])),
      apiService.getYields(filters).catch(() => storage.get('yields', [])),
    ]);

    // Calculate profit by group
    const profitData = calculateProfitByGroup(expenses, yields, groupBy);
    
    renderProfitTable(profitData, groupBy);
    updateProfitSummary(profitData);
    
  } catch (error) {
    console.error('Error calculating profit:', error);
    showToast('Failed to calculate profit', 'error');
  }
}

function calculateProfitByGroup(expenses, yields, groupBy) {
  const groups = {};
  
  // Process expenses
  expenses.forEach(expense => {
    const key = expense[groupBy] || 'Unknown';
    if (!groups[key]) {
      groups[key] = { revenue: 0, expenses: 0 };
    }
    groups[key].expenses += expense.quantity * expense.unitPrice;
  });
  
  // Process yields
  yields.forEach(yieldData => {
    const key = yieldData[groupBy] || 'Unknown';
    if (!groups[key]) {
      groups[key] = { revenue: 0, expenses: 0 };
    }
    groups[key].revenue += yieldData.amount * yieldData.pricePerUnit;
  });
  
  // Convert to array and calculate net profit
  return Object.entries(groups).map(([group, data]) => {
    const netProfit = data.revenue - data.expenses;
    const profitMargin = data.revenue > 0 ? (netProfit / data.revenue) * 100 : 0;
    
    return {
      group,
      revenue: data.revenue,
      expenses: data.expenses,
      netProfit,
      profitMargin,
    };
  }).sort((a, b) => b.netProfit - a.netProfit);
}

function renderProfitTable(profitData, groupBy) {
  const tbody = document.getElementById('profit-tbody');
  
  if (!profitData || profitData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">No data available for the selected filters</td></tr>';
    return;
  }

  tbody.innerHTML = profitData.map(item => {
    const profitClass = item.netProfit >= 0 ? 'text-green-600' : 'text-red-600';
    const marginClass = item.profitMargin >= 0 ? 'text-green-600' : 'text-red-600';
    
    return `
      <tr>
        <td class="font-medium">${item.group}</td>
        <td>${formatters.currency(item.revenue)}</td>
        <td>${formatters.currency(item.expenses)}</td>
        <td class="font-semibold ${profitClass}">${formatters.currency(item.netProfit)}</td>
        <td class="font-semibold ${marginClass}">${formatters.percentage(item.profitMargin)}</td>
      </tr>
    `;
  }).join('');
}

function updateProfitSummary(profitData) {
  const totalRevenue = profitData.reduce((sum, item) => sum + item.revenue, 0);
  const totalExpenses = profitData.reduce((sum, item) => sum + item.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;
  
  document.getElementById('total-revenue').textContent = formatters.currency(totalRevenue);
  document.getElementById('total-expenses').textContent = formatters.currency(totalExpenses);
  
  const profitElement = document.getElementById('net-profit');
  profitElement.textContent = formatters.currency(netProfit);
  profitElement.className = `text-3xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`;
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
