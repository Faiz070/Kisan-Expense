// Utility functions for formatting data

export const formatters = {
  // Format currency (default to Indian Rupee)
  currency(amount, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 2,
    }).format(amount);
  },

  // Format date
  date(dateString, options = {}) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    }).format(date);
  },

  // Format number with commas (Indian locale)
  number(num) {
    return new Intl.NumberFormat('en-IN').format(num);
  },

  // Format percentage
  percentage(value, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
  },

  // Format weight (kg, tons, etc.)
  weight(amount, unit = 'kg') {
    return `${this.number(amount)} ${unit}`;
  },
};
