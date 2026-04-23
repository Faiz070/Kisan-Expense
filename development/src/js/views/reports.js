import { apiService } from '../services/api.js';
import { showToast } from '../utils/toast.js';
import { storage } from '../utils/storage.js';
import { formatters } from '../utils/formatters.js';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

export async function renderReports(container) {
  container.innerHTML = `
    <div class="mb-6">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">Reports</h2>
      <p class="text-gray-600">Generate and export reports in PDF or Excel format</p>
    </div>

    <div class="mb-6 card">
      <h3 class="text-xl font-bold mb-4">Report Filters</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div>
          <label for="report-type" class="label">Report Type *</label>
          <select id="report-type" class="input" required>
            <option value="expenses">Expenses Report</option>
            <option value="yields">Yields Report</option>
            <option value="profit">Profit Analysis</option>
            <option value="comprehensive">Comprehensive Report</option>
          </select>
        </div>
        <div>
          <label for="report-format" class="label">Export Format *</label>
          <select id="report-format" class="input" required>
            <option value="pdf">PDF</option>
            <option value="xlsx">Excel (XLSX)</option>
          </select>
        </div>
        <div>
          <label for="report-season" class="label">Season</label>
          <select id="report-season" class="input">
            <option value="">All Seasons</option>
          </select>
        </div>
        <div>
          <label for="report-field" class="label">Field</label>
          <select id="report-field" class="input">
            <option value="">All Fields</option>
          </select>
        </div>
        <div>
          <label for="report-crop" class="label">Crop</label>
          <select id="report-crop" class="input">
            <option value="">All Crops</option>
          </select>
        </div>
        <div>
          <label for="report-start-date" class="label">Start Date</label>
          <input type="date" id="report-start-date" class="input">
        </div>
        <div>
          <label for="report-end-date" class="label">End Date</label>
          <input type="date" id="report-end-date" class="input">
        </div>
      </div>
      <div class="flex space-x-4">
        <button id="generate-report" class="btn btn-primary">Generate Report</button>
        <button id="preview-report" class="btn btn-secondary">Preview</button>
      </div>
    </div>

    <div id="report-preview" class="card hidden">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-xl font-bold">Report Preview</h3>
        <button id="close-preview" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
      </div>
      <div id="preview-content" class="overflow-x-auto"></div>
    </div>
  `;

  setupEventListeners();
  loadFilterOptions();
}

function setupEventListeners() {
  document.getElementById('generate-report').addEventListener('click', generateReport);
  document.getElementById('preview-report').addEventListener('click', previewReport);
  document.getElementById('close-preview').addEventListener('click', () => {
    document.getElementById('report-preview').classList.add('hidden');
  });
}

async function generateReport() {
  try {
    const reportType = document.getElementById('report-type').value;
    const format = document.getElementById('report-format').value;
    const filters = getReportFilters();

    showToast('Generating report...', 'info');

    if (format === 'pdf') {
      await generatePDFReport(reportType, filters);
    } else {
      await generateExcelReport(reportType, filters);
    }

    showToast('Report generated successfully', 'success');
  } catch (error) {
    console.error('Error generating report:', error);
    showToast('Failed to generate report', 'error');
  }
}

async function generatePDFReport(reportType, filters) {
  const doc = new jsPDF();
  let yPos = 20;

  // Header
  doc.setFontSize(18);
  doc.text('ARM Input Expense Tracker', 14, yPos);
  yPos += 10;
  doc.setFontSize(12);
  doc.text(`Report: ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`, 14, yPos);
  yPos += 10;
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, yPos);
  yPos += 15;

  // Get data
  const [expenses, yields] = await Promise.all([
    apiService.getExpenses(filters).catch(() => storage.get('expenses', [])),
    apiService.getYields(filters).catch(() => storage.get('yields', [])),
  ]);

  if (reportType === 'expenses' || reportType === 'comprehensive') {
    yPos = addExpensesToPDF(doc, expenses, yPos);
  }

  if (reportType === 'yields' || reportType === 'comprehensive') {
    yPos = addYieldsToPDF(doc, yields, yPos);
  }

  if (reportType === 'profit' || reportType === 'comprehensive') {
    yPos = addProfitToPDF(doc, expenses, yields, yPos);
  }

  // Save PDF
  const filename = `report_${reportType}_${Date.now()}.pdf`;
  doc.save(filename);
}

function addExpensesToPDF(doc, expenses, yPos) {
  doc.setFontSize(14);
  doc.text('Expenses', 14, yPos);
  yPos += 10;

  if (expenses.length === 0) {
    doc.text('No expenses found', 14, yPos);
    return yPos + 15;
  }

  doc.setFontSize(10);
  let tableY = yPos;
  const startX = 14;
  const colWidths = [30, 25, 20, 25, 30, 30];
  const headers = ['Date', 'Type', 'Field', 'Crop', 'Quantity', 'Total'];

  // Headers
  headers.forEach((header, i) => {
    doc.text(header, startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableY);
  });
  tableY += 5;

  // Data rows
  expenses.slice(0, 20).forEach(expense => {
    if (tableY > 250) {
      doc.addPage();
      tableY = 20;
    }
    const row = [
      formatters.date(expense.date, { month: 'short', day: 'numeric' }),
      expense.type,
      expense.field || '-',
      expense.crop || '-',
      `${expense.quantity} ${expense.unit}`,
      formatters.currency(expense.quantity * expense.unitPrice),
    ];
    row.forEach((cell, i) => {
      doc.text(cell, startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableY);
    });
    tableY += 5;
  });

  // Total
  const total = expenses.reduce((sum, e) => sum + (e.quantity * e.unitPrice), 0);
  tableY += 5;
  doc.setFontStyle('bold');
  doc.text(`Total: ${formatters.currency(total)}`, startX, tableY);

  return tableY + 15;
}

function addYieldsToPDF(doc, yields, yPos) {
  if (yPos > 200) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFontSize(14);
  doc.text('Yields', 14, yPos);
  yPos += 10;

  if (yields.length === 0) {
    doc.text('No yields found', 14, yPos);
    return yPos + 15;
  }

  doc.setFontSize(10);
  let tableY = yPos;
  const startX = 14;
  const colWidths = [30, 25, 20, 25, 30, 30];
  const headers = ['Date', 'Field', 'Crop', 'Season', 'Amount', 'Revenue'];

  headers.forEach((header, i) => {
    doc.text(header, startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableY);
  });
  tableY += 5;

  yields.slice(0, 20).forEach(yieldData => {
    if (tableY > 250) {
      doc.addPage();
      tableY = 20;
    }
    const revenue = yieldData.amount * yieldData.pricePerUnit;
    const row = [
      formatters.date(yieldData.date, { month: 'short', day: 'numeric' }),
      yieldData.field || '-',
      yieldData.crop || '-',
      yieldData.season || '-',
      `${yieldData.amount} ${yieldData.unit}`,
      formatters.currency(revenue),
    ];
    row.forEach((cell, i) => {
      doc.text(cell, startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableY);
    });
    tableY += 5;
  });

  const total = yields.reduce((sum, y) => sum + (y.amount * y.pricePerUnit), 0);
  tableY += 5;
  doc.setFontStyle('bold');
  doc.text(`Total Revenue: ${formatters.currency(total)}`, startX, tableY);

  return tableY + 15;
}

function addProfitToPDF(doc, expenses, yields, yPos) {
  if (yPos > 200) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFontSize(14);
  doc.text('Profit Analysis', 14, yPos);
  yPos += 10;

  const totalRevenue = yields.reduce((sum, y) => sum + (y.amount * y.pricePerUnit), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.quantity * e.unitPrice), 0);
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  doc.setFontSize(10);
  doc.text(`Total Revenue: ${formatters.currency(totalRevenue)}`, 14, yPos);
  yPos += 5;
  doc.text(`Total Expenses: ${formatters.currency(totalExpenses)}`, 14, yPos);
  yPos += 5;
  doc.setFontStyle('bold');
  doc.text(`Net Profit: ${formatters.currency(netProfit)}`, 14, yPos);
  yPos += 5;
  doc.setFontStyle('normal');
  doc.text(`Profit Margin: ${formatters.percentage(profitMargin)}`, 14, yPos);

  return yPos + 15;
}

async function generateExcelReport(reportType, filters) {
  const workbook = XLSX.utils.book_new();
  
  const [expenses, yields] = await Promise.all([
    apiService.getExpenses(filters).catch(() => storage.get('expenses', [])),
    apiService.getYields(filters).catch(() => storage.get('yields', [])),
  ]);

  if (reportType === 'expenses' || reportType === 'comprehensive') {
    const expensesData = expenses.map(exp => ({
      Date: formatters.date(exp.date),
      Type: exp.type,
      Field: exp.field || '',
      Crop: exp.crop || '',
      Season: exp.season || '',
      Quantity: exp.quantity,
      Unit: exp.unit || '',
      'Unit Price': exp.unitPrice,
      'Total Cost': exp.quantity * exp.unitPrice,
      Notes: exp.notes || '',
    }));
    const ws = XLSX.utils.json_to_sheet(expensesData);
    XLSX.utils.book_append_sheet(workbook, ws, 'Expenses');
  }

  if (reportType === 'yields' || reportType === 'comprehensive') {
    const yieldsData = yields.map(y => ({
      Date: formatters.date(y.date),
      Field: y.field || '',
      Crop: y.crop || '',
      Season: y.season || '',
      'Yield Amount': y.amount,
      Unit: y.unit || '',
      'Price per Unit': y.pricePerUnit,
      'Total Revenue': y.amount * y.pricePerUnit,
      Quality: y.quality || '',
      Notes: y.notes || '',
    }));
    const ws = XLSX.utils.json_to_sheet(yieldsData);
    XLSX.utils.book_append_sheet(workbook, ws, 'Yields');
  }

  if (reportType === 'profit' || reportType === 'comprehensive') {
    const profitData = calculateProfitData(expenses, yields);
    const ws = XLSX.utils.json_to_sheet(profitData);
    XLSX.utils.book_append_sheet(workbook, ws, 'Profit Analysis');
  }

  // Save Excel file
  const filename = `report_${reportType}_${Date.now()}.xlsx`;
  XLSX.writeFile(workbook, filename);
}

function calculateProfitData(expenses, yields) {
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

  return Object.entries(cropData).map(([crop, data]) => {
    const netProfit = data.revenue - data.expenses;
    const profitMargin = data.revenue > 0 ? (netProfit / data.revenue) * 100 : 0;
    return {
      Crop: crop,
      Revenue: data.revenue,
      Expenses: data.expenses,
      'Net Profit': netProfit,
      'Profit Margin (%)': profitMargin,
    };
  });
}

async function previewReport() {
  try {
    const reportType = document.getElementById('report-type').value;
    const filters = getReportFilters();

    const [expenses, yields] = await Promise.all([
      apiService.getExpenses(filters).catch(() => storage.get('expenses', [])),
      apiService.getYields(filters).catch(() => storage.get('yields', [])),
    ]);

    const preview = document.getElementById('preview-content');
    let html = '<div class="space-y-6">';

    if (reportType === 'expenses' || reportType === 'comprehensive') {
      html += generateExpensesPreview(expenses);
    }

    if (reportType === 'yields' || reportType === 'comprehensive') {
      html += generateYieldsPreview(yields);
    }

    if (reportType === 'profit' || reportType === 'comprehensive') {
      html += generateProfitPreview(expenses, yields);
    }

    html += '</div>';
    preview.innerHTML = html;
    document.getElementById('report-preview').classList.remove('hidden');
  } catch (error) {
    console.error('Error previewing report:', error);
    showToast('Failed to preview report', 'error');
  }
}

function generateExpensesPreview(expenses) {
  const total = expenses.reduce((sum, e) => sum + (e.quantity * e.unitPrice), 0);
  return `
    <div>
      <h4 class="font-bold text-lg mb-2">Expenses</h4>
      <table class="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Field</th>
            <th>Crop</th>
            <th>Total Cost</th>
          </tr>
        </thead>
        <tbody>
          ${expenses.slice(0, 10).map(exp => `
            <tr>
              <td>${formatters.date(exp.date)}</td>
              <td>${exp.type}</td>
              <td>${exp.field || '-'}</td>
              <td>${exp.crop || '-'}</td>
              <td>${formatters.currency(exp.quantity * exp.unitPrice)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <p class="mt-2 font-semibold">Total: ${formatters.currency(total)}</p>
    </div>
  `;
}

function generateYieldsPreview(yields) {
  const total = yields.reduce((sum, y) => sum + (y.amount * y.pricePerUnit), 0);
  return `
    <div>
      <h4 class="font-bold text-lg mb-2">Yields</h4>
      <table class="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Field</th>
            <th>Crop</th>
            <th>Amount</th>
            <th>Revenue</th>
          </tr>
        </thead>
        <tbody>
          ${yields.slice(0, 10).map(y => `
            <tr>
              <td>${formatters.date(y.date)}</td>
              <td>${y.field || '-'}</td>
              <td>${y.crop || '-'}</td>
              <td>${y.amount} ${y.unit}</td>
              <td>${formatters.currency(y.amount * y.pricePerUnit)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <p class="mt-2 font-semibold">Total Revenue: ${formatters.currency(total)}</p>
    </div>
  `;
}

function generateProfitPreview(expenses, yields) {
  const totalRevenue = yields.reduce((sum, y) => sum + (y.amount * y.pricePerUnit), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.quantity * e.unitPrice), 0);
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  return `
    <div>
      <h4 class="font-bold text-lg mb-2">Profit Analysis</h4>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">Total Revenue</p>
          <p class="text-xl font-bold text-green-600">${formatters.currency(totalRevenue)}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Total Expenses</p>
          <p class="text-xl font-bold text-red-600">${formatters.currency(totalExpenses)}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Net Profit</p>
          <p class="text-xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}">${formatters.currency(netProfit)}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Profit Margin</p>
          <p class="text-xl font-bold">${formatters.percentage(profitMargin)}</p>
        </div>
      </div>
    </div>
  `;
}

function getReportFilters() {
  return {
    season: document.getElementById('report-season')?.value || '',
    field: document.getElementById('report-field')?.value || '',
    crop: document.getElementById('report-crop')?.value || '',
    startDate: document.getElementById('report-start-date')?.value || '',
    endDate: document.getElementById('report-end-date')?.value || '',
  };
}

async function loadFilterOptions() {
  try {
    const [seasons, fields, crops] = await Promise.all([
      apiService.getSeasons().catch(() => []),
      apiService.getFields().catch(() => []),
      apiService.getCrops().catch(() => []),
    ]);

    ['report-season', 'report-field', 'report-crop'].forEach((id, index) => {
      const select = document.getElementById(id);
      const data = [seasons, fields, crops][index];
      if (select && data.length > 0) {
        data.forEach(item => {
          const option = document.createElement('option');
          option.value = item;
          option.textContent = item;
          select.appendChild(option);
        });
      }
    });
  } catch (error) {
    console.error('Error loading filter options:', error);
  }
}
