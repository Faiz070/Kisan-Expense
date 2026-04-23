// API Service for backend integration
// Update API_BASE_URL to match your backend endpoint

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Expense endpoints
  async getExpenses(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/expenses${queryParams ? `?${queryParams}` : ''}`);
  }

  async createExpense(expense) {
    return this.request('/expenses', {
      method: 'POST',
      body: JSON.stringify(expense),
    });
  }

  async updateExpense(id, expense) {
    return this.request(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(expense),
    });
  }

  async deleteExpense(id) {
    return this.request(`/expenses/${id}`, {
      method: 'DELETE',
    });
  }

  // Yield endpoints
  async getYields(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/yields${queryParams ? `?${queryParams}` : ''}`);
  }

  async createYield(yieldData) {
    return this.request('/yields', {
      method: 'POST',
      body: JSON.stringify(yieldData),
    });
  }

  async updateYield(id, yieldData) {
    return this.request(`/yields/${id}`, {
      method: 'PUT',
      body: JSON.stringify(yieldData),
    });
  }

  async deleteYield(id) {
    return this.request(`/yields/${id}`, {
      method: 'DELETE',
    });
  }

  // Profit calculation endpoints
  async getProfitAnalysis(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/profit${queryParams ? `?${queryParams}` : ''}`);
  }

  // Analytics endpoints
  async getAnalytics(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/analytics${queryParams ? `?${queryParams}` : ''}`);
  }

  // Report endpoints
  async generateReport(type, filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/reports/${type}${queryParams ? `?${queryParams}` : ''}`);
  }

  // Field and crop management
  async getFields() {
    return this.request('/fields');
  }

  async getCrops() {
    return this.request('/crops');
  }

  async getSeasons() {
    return this.request('/seasons');
  }
}

export const apiService = new ApiService();
