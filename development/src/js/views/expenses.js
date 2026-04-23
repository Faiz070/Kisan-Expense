import { apiService } from '../services/api.js';
import { showToast } from '../utils/toast.js';
import { formatters } from '../utils/formatters.js';
import { storage } from '../utils/storage.js';

const EXPENSE_TYPES = ['fertilizer', 'seed', 'fuel', 'labor', 'pesticides'];

export async function renderExpenses(container) {
  container.innerHTML = `
    <!-- Hero Section -->
    <div class="bg-gradient-to-r from-green-600 via-green-500 to-emerald-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-4xl font-bold mb-3 flex items-center">
            <span class="text-5xl mr-3">💰</span>
            Input Expenses
          </h2>
          <p class="text-green-100 text-lg leading-relaxed">
            Track and manage all your farming input costs. From seeds to fertilizers, keep detailed records to optimize your farm's profitability.
          </p>
          <div class="mt-4 flex items-center space-x-4 text-sm">
            <span class="bg-white bg-opacity-20 px-3 py-1 rounded-full">📊 Cost Analysis</span>
            <span class="bg-white bg-opacity-20 px-3 py-1 rounded-full">🌾 Input Tracking</span>
            <span class="bg-white bg-opacity-20 px-3 py-1 rounded-full">💡 Profit Optimization</span>
          </div>
        </div>
        <div class="hidden md:block">
          <div class="text-8xl opacity-20">🌱</div>
        </div>
      </div>
    </div>

    <!-- Quick Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-semibold">Total Expenses</p>
            <p class="text-3xl font-bold text-green-600 mt-2" id="total-expenses">${formatters.currency(0)}</p>
          </div>
          <div class="text-4xl text-green-200">💰</div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-semibold">This Month</p>
            <p class="text-3xl font-bold text-blue-600 mt-2" id="monthly-expenses">${formatters.currency(0)}</p>
          </div>
          <div class="text-4xl text-blue-200">📅</div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-amber-500 hover:shadow-xl transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-semibold">Avg per Acre</p>
            <p class="text-3xl font-bold text-amber-600 mt-2" id="avg-per-acre">${formatters.currency(0)}</p>
          </div>
          <div class="text-4xl text-amber-200">🌾</div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-semibold">Top Category</p>
            <p class="text-2xl font-bold text-purple-600 mt-2" id="top-category">None</p>
          </div>
          <div class="text-4xl text-purple-200">🏆</div>
        </div>
      </div>
    </div>

    <!-- Expense Categories Overview -->
    <div class="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-8 border-2 border-green-200">
      <h3 class="text-2xl font-bold text-gray-800 mb-4 flex items-center">
        <span class="text-3xl mr-2">📊</span>
        Expense Categories
      </h3>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4" id="expense-categories">
        ${EXPENSE_TYPES.map(type => `
          <div class="bg-white rounded-lg p-4 shadow-md text-center hover:shadow-lg transition-shadow">
            <div class="text-3xl mb-2">${getExpenseIcon(type)}</div>
            <h4 class="font-semibold text-gray-800 capitalize">${type}</h4>
            <p class="text-2xl font-bold text-green-600 mt-1" id="category-${type}">${formatters.currency(0)}</p>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex items-center gap-3">
        <button id="add-expense-btn" class="btn btn-primary">
          + Add Expense
        </button>
        <button id="export-expenses-btn" class="btn btn-secondary">Export CSV</button>
      </div>

      <div class="flex items-center gap-3">
        <input id="search-expenses" type="search" placeholder="Search by crop, field or type" class="input w-full md:w-64" />
        <select id="filter-type" class="input w-auto">
          <option value="">All Types</option>
          ${EXPENSE_TYPES.map(type => `<option value="${type}">${type.charAt(0).toUpperCase() + type.slice(1)}</option>`).join('')}
        </select>
        <select id="filter-season" class="input w-auto">
          <option value="">All Seasons</option>
        </select>
        <select id="filter-field" class="input w-auto">
          <option value="">All Fields</option>
        </select>
      </div>
    </div>

    <div class="card">
      <div id="expenses-table-container" class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Field</th>
              <th>Crop</th>
              <th>Season</th>
              <th>Quantity</th>
              <th>Unit</th>
              <th>Unit Price</th>
              <th>Total Cost</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="expenses-tbody">
            <tr>
              <td colspan="10" class="text-center py-8 text-gray-500">Loading expenses...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div id="expenses-summary" class="mt-6 pt-6 border-t border-gray-200">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="bg-primary-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Total Expenses</p>
            <p id="total-expenses" class="text-2xl font-bold text-primary-600">${formatters.currency(0)}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Expense Modal -->
    <div id="expense-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-hidden="true">
      <div class="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-2xl font-bold" id="modal-title">Add Expense</h3>
            <button id="close-modal" class="text-gray-400 hover:text-gray-600 text-2xl" aria-label="Close modal">&times;</button>
          </div>
          <form id="expense-form">
            <input type="hidden" id="expense-id">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="expense-date" class="label">Date *</label>
                <input type="date" id="expense-date" class="input" required>
              </div>
              <div>
                <label for="expense-type" class="label">Type *</label>
                <select id="expense-type" class="input" required>
                  <option value="">Select type</option>
                  ${EXPENSE_TYPES.map(type => `<option value="${type}">${type.charAt(0).toUpperCase() + type.slice(1)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label for="expense-field" class="label">Field *</label>
                <input type="text" id="expense-field" class="input" placeholder="Field name" required>
              </div>
              <div>
                <label for="expense-crop" class="label">Crop *</label>
                <input type="text" id="expense-crop" class="input" placeholder="Crop name" required>
              </div>
              <div>
                <label for="expense-season" class="label">Season *</label>
                <input type="text" id="expense-season" class="input" placeholder="e.g., 2024 Spring" required>
              </div>
              <div>
                <label for="expense-quantity" class="label">Quantity *</label>
                <input type="number" id="expense-quantity" class="input" step="0.01" min="0" required>
              </div>
              <div>
                <label for="expense-unit" class="label">Unit *</label>
                <input type="text" id="expense-unit" class="input" placeholder="e.g., kg, liters, hours" required>
              </div>
              <div>
                <label for="expense-unit-price" class="label">Unit Price *</label>
                <input type="number" id="expense-unit-price" class="input" step="0.01" min="0" required>
              </div>
              <div>
                <label for="expense-total-preview" class="label">Estimated Total</label>
                <div id="expense-total-preview" class="text-lg font-semibold text-gray-800">${formatters.currency(0)}</div>
              </div>
              <div class="md:col-span-2">
                <label for="expense-notes" class="label">Notes</label>
                <textarea id="expense-notes" class="input" rows="3" placeholder="Additional notes..."></textarea>
              </div>
            </div>
            <div class="mt-6 flex justify-end space-x-4">
              <button type="button" id="cancel-expense" class="btn btn-secondary">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Expense</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  await loadExpenses();
  setupEventListeners();
  loadFilterOptions();
}

async function loadExpenses() {
  try {
    const filters = getFilters();
    const expenses = await apiService.getExpenses(filters).catch(() => {
      // Fallback to local storage if API fails
      return storage.get('expenses', []);
    });

    renderExpensesTable(expenses);
    updateSummary(expenses);
    
    // Cache expenses
    storage.set('expenses', expenses);
  } catch (error) {
    console.error('Error loading expenses:', error);
    showToast('Failed to load expenses. Using cached data.', 'warning');
    const cached = storage.get('expenses', []);
    renderExpensesTable(cached);
    updateSummary(cached);
  }
}

function renderExpensesTable(expenses) {
  const tbody = document.getElementById('expenses-tbody');
  
  if (!expenses || expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="text-center py-8 text-gray-500">No expenses recorded yet. Click "Add Expense" to get started.</td></tr>';
    return;
  }

  tbody.innerHTML = expenses.map(expense => `
    <tr>
      <td>${formatters.date(expense.date)}</td>
      <td><span class="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs font-medium">${expense.type}</span></td>
      <td>${expense.field || '-'}</td>
      <td>${expense.crop || '-'}</td>
      <td>${expense.season || '-'}</td>
      <td>${formatters.number(expense.quantity)}</td>
      <td>${expense.unit || '-'}</td>
      <td>${formatters.currency(expense.unitPrice)}</td>
      <td class="font-semibold">${formatters.currency(expense.quantity * expense.unitPrice)}</td>
      <td>
        <button class="text-primary-600 hover:text-primary-800 mr-2 edit-expense" data-id="${expense.id}">Edit</button>
        <button class="text-red-600 hover:text-red-800 delete-expense" data-id="${expense.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  // Attach event listeners
  document.querySelectorAll('.edit-expense').forEach(btn => {
    btn.addEventListener('click', (e) => editExpense(e.target.dataset.id));
  });

  document.querySelectorAll('.delete-expense').forEach(btn => {
    btn.addEventListener('click', (e) => deleteExpense(e.target.dataset.id));
  });
}

function updateSummary(expenses) {
  const total = expenses.reduce((sum, exp) => sum + (exp.quantity * exp.unitPrice), 0);

  // Update main total
  document.getElementById('total-expenses').textContent = formatters.currency(total);

  // Calculate monthly expenses
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
  }).reduce((sum, exp) => sum + (exp.quantity * exp.unitPrice), 0);

  // Calculate average per acre (assuming we have field data)
  const fields = [...new Set(expenses.map(exp => exp.field).filter(Boolean))];
  const avgPerAcre = fields.length > 0 ? total / fields.length : 0;

  // Find top category
  const categoryTotals = {};
  expenses.forEach(exp => {
    const cost = exp.quantity * exp.unitPrice;
    categoryTotals[exp.type] = (categoryTotals[exp.type] || 0) + cost;
  });
  const topCategory = Object.entries(categoryTotals).sort(([,a], [,b]) => b - a)[0]?.[0] || 'None';

  // Update all stats
  document.getElementById('monthly-expenses').textContent = formatters.currency(monthlyExpenses);
  document.getElementById('avg-per-acre').textContent = formatters.currency(avgPerAcre);
  document.getElementById('top-category').textContent = topCategory.charAt(0).toUpperCase() + topCategory.slice(1);

  // Update category breakdown
  EXPENSE_TYPES.forEach(type => {
    const element = document.getElementById(`category-${type}`);
    if (element) {
      element.textContent = formatters.currency(categoryTotals[type] || 0);
    }
  });
}

function getFilters() {
  return {
    type: document.getElementById('filter-type')?.value || '',
    season: document.getElementById('filter-season')?.value || '',
    field: document.getElementById('filter-field')?.value || '',
  };
}

function setupEventListeners() {
  // Add expense button
  document.getElementById('add-expense-btn').addEventListener('click', () => {
    openModal();
  });

  // Export button
  const exportBtn = document.getElementById('export-expenses-btn');
  if (exportBtn) exportBtn.addEventListener('click', exportExpensesCSV);

  // Search box
  const searchBox = document.getElementById('search-expenses');
  if (searchBox) searchBox.addEventListener('input', () => loadExpenses());

  // Close modal
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('cancel-expense').addEventListener('click', closeModal);

  // Form submission
  document.getElementById('expense-form').addEventListener('submit', handleSubmit);

  // Filters
  ['filter-type', 'filter-season', 'filter-field'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('change', loadExpenses);
    }
  });

  // Calculate total on input change
  ['expense-quantity', 'expense-unit-price'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('input', calculateTotal);
    }
  });
}

function openModal(expense = null) {
  const modal = document.getElementById('expense-modal');
  const form = document.getElementById('expense-form');
  const title = document.getElementById('modal-title');
  
  if (expense) {
    title.textContent = 'Edit Expense';
    document.getElementById('expense-id').value = expense.id;
    document.getElementById('expense-date').value = expense.date;
    document.getElementById('expense-type').value = expense.type;
    document.getElementById('expense-field').value = expense.field || '';
    document.getElementById('expense-crop').value = expense.crop || '';
    document.getElementById('expense-season').value = expense.season || '';
    document.getElementById('expense-quantity').value = expense.quantity || '';
    document.getElementById('expense-unit').value = expense.unit || '';
    document.getElementById('expense-unit-price').value = expense.unitPrice || '';
    document.getElementById('expense-notes').value = expense.notes || '';
  } else {
    title.textContent = 'Add Expense';
    form.reset();
    document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
  }
  
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  
  // Focus first input
  const firstInput = modal.querySelector('input, select, textarea');
  if (firstInput) {
    firstInput.focus();
  }
  
  // Add ESC key handler
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);
}

function closeModal() {
  const modal = document.getElementById('expense-modal');
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  document.getElementById('expense-form').reset();
}

async function handleSubmit(e) {
  e.preventDefault();
  
  const formData = {
    date: document.getElementById('expense-date').value,
    type: document.getElementById('expense-type').value,
    field: document.getElementById('expense-field').value,
    crop: document.getElementById('expense-crop').value,
    season: document.getElementById('expense-season').value,
    quantity: parseFloat(document.getElementById('expense-quantity').value),
    unit: document.getElementById('expense-unit').value,
    unitPrice: parseFloat(document.getElementById('expense-unit-price').value),
    notes: document.getElementById('expense-notes').value,
  };

  const id = document.getElementById('expense-id').value;
  
  try {
    if (id) {
      await apiService.updateExpense(id, formData).catch(() => {
        // Fallback: update local storage
        const expenses = storage.get('expenses', []);
        const index = expenses.findIndex(e => e.id === id);
        if (index !== -1) {
          expenses[index] = { ...formData, id };
          storage.set('expenses', expenses);
        }
      });
      showToast('Expense updated successfully', 'success');
    } else {
      const newExpense = await apiService.createExpense(formData).catch(() => {
        // Fallback: save to local storage
        const expenses = storage.get('expenses', []);
        const newId = Date.now().toString();
        expenses.push({ ...formData, id: newId });
        storage.set('expenses', expenses);
        return { ...formData, id: newId };
      });
      showToast('Expense added successfully', 'success');
    }
    
    closeModal();
    await loadExpenses();
  } catch (error) {
    console.error('Error saving expense:', error);
    showToast('Failed to save expense', 'error');
  }
}

async function editExpense(id) {
  try {
    const expenses = storage.get('expenses', []);
    const expense = expenses.find(e => e.id === id);
    if (expense) {
      openModal(expense);
    } else {
      showToast('Expense not found', 'error');
    }
  } catch (error) {
    console.error('Error loading expense:', error);
    showToast('Failed to load expense', 'error');
  }
}

async function deleteExpense(id) {
  if (!confirm('Are you sure you want to delete this expense?')) return;
  
  try {
    await apiService.deleteExpense(id).catch(() => {
      // Fallback: remove from local storage
      const expenses = storage.get('expenses', []);
      const filtered = expenses.filter(e => e.id !== id);
      storage.set('expenses', filtered);
    });
    
    showToast('Expense deleted successfully', 'success');
    await loadExpenses();
  } catch (error) {
    console.error('Error deleting expense:', error);
    showToast('Failed to delete expense', 'error');
  }
}

function calculateTotal() {
  const quantity = parseFloat(document.getElementById('expense-quantity').value) || 0;
  const unitPrice = parseFloat(document.getElementById('expense-unit-price').value) || 0;
  const total = quantity * unitPrice;
  const preview = document.getElementById('expense-total-preview');
  if (preview) preview.textContent = formatters.currency(total);
}

function exportExpensesCSV() {
  const expenses = storage.get('expenses', []);
  if (!expenses || expenses.length === 0) {
    showToast('No expenses to export', 'warning');
    return;
  }

  const headers = ['Date','Type','Field','Crop','Season','Quantity','Unit','Unit Price','Total Cost','Notes'];
  const rows = expenses.map(e => ([
    formatters.date(e.date),
    e.type,
    e.field || '',
    e.crop || '',
    e.season || '',
    e.quantity,
    e.unit || '',
    e.unitPrice,
    (e.quantity * e.unitPrice).toFixed(2),
    e.notes || '',
  ]));

  const csvContent = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses_${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Expenses exported', 'success');
}

async function loadFilterOptions() {
  try {
    const [seasons, fields] = await Promise.all([
      apiService.getSeasons().catch(() => []),
      apiService.getFields().catch(() => []),
    ]);

    const seasonSelect = document.getElementById('filter-season');
    const fieldSelect = document.getElementById('filter-field');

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
  } catch (error) {
    console.error('Error loading filter options:', error);
  }
}

function getExpenseIcon(type) {
  const icons = {
    fertilizer: '🌱',
    seed: '🌾',
    fuel: '⛽',
    labor: '👷',
    pesticides: '🧪'
  };
  return icons[type] || '💰';
}

