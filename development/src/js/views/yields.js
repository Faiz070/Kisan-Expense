import { apiService } from '../services/api.js';
import { showToast } from '../utils/toast.js';
import { formatters } from '../utils/formatters.js';
import { storage } from '../utils/storage.js';

export async function renderYields(container) {
  container.innerHTML = `
    <div class="mb-6">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">Yields</h2>
      <p class="text-gray-600">Record and manage your crop yields</p>
    </div>

    <div class="mb-6 flex justify-between items-center">
      <button id="add-yield-btn" class="btn btn-primary">
        + Add Yield
      </button>
      <div class="flex space-x-4">
        <select id="filter-crop" class="input w-auto">
          <option value="">All Crops</option>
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
      <div id="yields-table-container" class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Field</th>
              <th>Crop</th>
              <th>Season</th>
              <th>Yield Amount</th>
              <th>Unit</th>
              <th>Price per Unit</th>
              <th>Total Revenue</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="yields-tbody">
            <tr>
              <td colspan="9" class="text-center py-8 text-gray-500">Loading yields...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div id="yields-summary" class="mt-6 pt-6 border-t border-gray-200">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-green-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Total Yield</p>
            <p id="total-yield" class="text-2xl font-bold text-green-600">0 kg</p>
          </div>
          <div class="bg-primary-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Total Revenue</p>
            <p id="total-revenue" class="text-2xl font-bold text-primary-600">${formatters.currency(0)}</p>
          </div>
          <div class="bg-blue-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Average Yield</p>
            <p id="avg-yield" class="text-2xl font-bold text-blue-600">0 kg</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Yield Modal -->
    <div id="yield-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-hidden="true">
      <div class="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-2xl font-bold" id="modal-title">Add Yield</h3>
            <button id="close-modal" class="text-gray-400 hover:text-gray-600 text-2xl" aria-label="Close modal">&times;</button>
          </div>
          <form id="yield-form">
            <input type="hidden" id="yield-id">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="yield-date" class="label">Date *</label>
                <input type="date" id="yield-date" class="input" required>
              </div>
              <div>
                <label for="yield-field" class="label">Field *</label>
                <input type="text" id="yield-field" class="input" placeholder="Field name" required>
              </div>
              <div>
                <label for="yield-crop" class="label">Crop *</label>
                <input type="text" id="yield-crop" class="input" placeholder="Crop name" required>
              </div>
              <div>
                <label for="yield-season" class="label">Season *</label>
                <input type="text" id="yield-season" class="input" placeholder="e.g., 2024 Spring" required>
              </div>
              <div>
                <label for="yield-amount" class="label">Yield Amount *</label>
                <input type="number" id="yield-amount" class="input" step="0.01" min="0" required>
              </div>
              <div>
                <label for="yield-unit" class="label">Unit *</label>
                <input type="text" id="yield-unit" class="input" placeholder="e.g., kg, tons, bags" required>
              </div>
              <div>
                <label for="yield-price" class="label">Price per Unit *</label>
                <input type="number" id="yield-price" class="input" step="0.01" min="0" required>
              </div>
              <div>
                <label for="yield-quality" class="label">Quality Grade</label>
                <select id="yield-quality" class="input">
                  <option value="">Select grade</option>
                  <option value="A">Grade A</option>
                  <option value="B">Grade B</option>
                  <option value="C">Grade C</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label for="yield-notes" class="label">Notes</label>
                <textarea id="yield-notes" class="input" rows="3" placeholder="Additional notes..."></textarea>
              </div>
            </div>
            <div class="mt-6 flex justify-end space-x-4">
              <button type="button" id="cancel-yield" class="btn btn-secondary">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Yield</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  await loadYields();
  setupEventListeners();
  loadFilterOptions();
}

async function loadYields() {
  try {
    const filters = getFilters();
    const yields = await apiService.getYields(filters).catch(() => {
      return storage.get('yields', []);
    });

    renderYieldsTable(yields);
    updateSummary(yields);
    
    storage.set('yields', yields);
  } catch (error) {
    console.error('Error loading yields:', error);
    showToast('Failed to load yields. Using cached data.', 'warning');
    const cached = storage.get('yields', []);
    renderYieldsTable(cached);
    updateSummary(cached);
  }
}

function renderYieldsTable(yields) {
  const tbody = document.getElementById('yields-tbody');
  
  if (!yields || yields.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="text-center py-8 text-gray-500">No yields recorded yet. Click "Add Yield" to get started.</td></tr>';
    return;
  }

  tbody.innerHTML = yields.map(yieldData => {
    const revenue = yieldData.amount * yieldData.pricePerUnit;
    return `
      <tr>
        <td>${formatters.date(yieldData.date)}</td>
        <td>${yieldData.field || '-'}</td>
        <td>${yieldData.crop || '-'}</td>
        <td>${yieldData.season || '-'}</td>
        <td>${formatters.number(yieldData.amount)}</td>
        <td>${yieldData.unit || '-'}</td>
        <td>${formatters.currency(yieldData.pricePerUnit)}</td>
        <td class="font-semibold text-green-600">${formatters.currency(revenue)}</td>
        <td>
          <button class="text-primary-600 hover:text-primary-800 mr-2 edit-yield" data-id="${yieldData.id}">Edit</button>
          <button class="text-red-600 hover:text-red-800 delete-yield" data-id="${yieldData.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  document.querySelectorAll('.edit-yield').forEach(btn => {
    btn.addEventListener('click', (e) => editYield(e.target.dataset.id));
  });

  document.querySelectorAll('.delete-yield').forEach(btn => {
    btn.addEventListener('click', (e) => deleteYield(e.target.dataset.id));
  });
}

function updateSummary(yields) {
  if (!yields || yields.length === 0) {
    document.getElementById('total-yield').textContent = '0 kg';
    document.getElementById('total-revenue').textContent = formatters.currency(0);
    document.getElementById('avg-yield').textContent = '0 kg';
    return;
  }

  const totalYield = yields.reduce((sum, y) => sum + y.amount, 0);
  const totalRevenue = yields.reduce((sum, y) => sum + (y.amount * y.pricePerUnit), 0);
  const avgYield = totalYield / yields.length;
  const unit = yields[0]?.unit || 'kg';

  document.getElementById('total-yield').textContent = `${formatters.number(totalYield)} ${unit}`;
  document.getElementById('total-revenue').textContent = formatters.currency(totalRevenue);
  document.getElementById('avg-yield').textContent = `${formatters.number(avgYield)} ${unit}`;
}

function getFilters() {
  return {
    crop: document.getElementById('filter-crop')?.value || '',
    season: document.getElementById('filter-season')?.value || '',
    field: document.getElementById('filter-field')?.value || '',
  };
}

function setupEventListeners() {
  document.getElementById('add-yield-btn').addEventListener('click', () => {
    openModal();
  });

  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('cancel-yield').addEventListener('click', closeModal);

  document.getElementById('yield-form').addEventListener('submit', handleSubmit);

  ['filter-crop', 'filter-season', 'filter-field'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('change', loadYields);
    }
  });
}

function openModal(yieldData = null) {
  const modal = document.getElementById('yield-modal');
  const form = document.getElementById('yield-form');
  const title = document.getElementById('modal-title');
  
  if (yieldData) {
    title.textContent = 'Edit Yield';
    document.getElementById('yield-id').value = yieldData.id;
    document.getElementById('yield-date').value = yieldData.date;
    document.getElementById('yield-field').value = yieldData.field || '';
    document.getElementById('yield-crop').value = yieldData.crop || '';
    document.getElementById('yield-season').value = yieldData.season || '';
    document.getElementById('yield-amount').value = yieldData.amount || '';
    document.getElementById('yield-unit').value = yieldData.unit || '';
    document.getElementById('yield-price').value = yieldData.pricePerUnit || '';
    document.getElementById('yield-quality').value = yieldData.quality || '';
    document.getElementById('yield-notes').value = yieldData.notes || '';
  } else {
    title.textContent = 'Add Yield';
    form.reset();
    document.getElementById('yield-date').value = new Date().toISOString().split('T')[0];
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
  const modal = document.getElementById('yield-modal');
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  document.getElementById('yield-form').reset();
}

async function handleSubmit(e) {
  e.preventDefault();
  
  const formData = {
    date: document.getElementById('yield-date').value,
    field: document.getElementById('yield-field').value,
    crop: document.getElementById('yield-crop').value,
    season: document.getElementById('yield-season').value,
    amount: parseFloat(document.getElementById('yield-amount').value),
    unit: document.getElementById('yield-unit').value,
    pricePerUnit: parseFloat(document.getElementById('yield-price').value),
    quality: document.getElementById('yield-quality').value,
    notes: document.getElementById('yield-notes').value,
  };

  const id = document.getElementById('yield-id').value;
  
  try {
    if (id) {
      await apiService.updateYield(id, formData).catch(() => {
        const yields = storage.get('yields', []);
        const index = yields.findIndex(y => y.id === id);
        if (index !== -1) {
          yields[index] = { ...formData, id };
          storage.set('yields', yields);
        }
      });
      showToast('Yield updated successfully', 'success');
    } else {
      await apiService.createYield(formData).catch(() => {
        const yields = storage.get('yields', []);
        const newId = Date.now().toString();
        yields.push({ ...formData, id: newId });
        storage.set('yields', yields);
        return { ...formData, id: newId };
      });
      showToast('Yield added successfully', 'success');
    }
    
    closeModal();
    await loadYields();
  } catch (error) {
    console.error('Error saving yield:', error);
    showToast('Failed to save yield', 'error');
  }
}

async function editYield(id) {
  try {
    const yields = storage.get('yields', []);
    const yieldData = yields.find(y => y.id === id);
    if (yieldData) {
      openModal(yieldData);
    } else {
      showToast('Yield not found', 'error');
    }
  } catch (error) {
    console.error('Error loading yield:', error);
    showToast('Failed to load yield', 'error');
  }
}

async function deleteYield(id) {
  if (!confirm('Are you sure you want to delete this yield?')) return;
  
  try {
    await apiService.deleteYield(id).catch(() => {
      const yields = storage.get('yields', []);
      const filtered = yields.filter(y => y.id !== id);
      storage.set('yields', filtered);
    });
    
    showToast('Yield deleted successfully', 'success');
    await loadYields();
  } catch (error) {
    console.error('Error deleting yield:', error);
    showToast('Failed to delete yield', 'error');
  }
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

