import { renderHome } from './views/home.js';
import { renderExpenses } from './views/expenses.js';
import { renderYields } from './views/yields.js';
import { renderProfit } from './views/profit.js';
import { renderAnalytics } from './views/analytics.js';
import { renderReports } from './views/reports.js';
import { renderLogin } from './views/login.js';
import { renderSignup } from './views/signup.js';

const routes = {
  home: renderHome,
  login: renderLogin,
  signup: renderSignup,
  expenses: renderExpenses,
  yields: renderYields,
  profit: renderProfit,
  analytics: renderAnalytics,
  reports: renderReports,
};

export const router = {
  currentRoute: 'home',
  
  init() {
    // Check for hash-based routing
    const hash = window.location.hash.slice(1) || 'home';
    this.navigate(hash);
    
    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      const route = window.location.hash.slice(1) || 'home';
      this.navigate(route);
    });
  },
  
  navigate(route) {
    if (!routes[route]) {
      console.warn(`Route ${route} not found`);
      route = 'expenses';
    }
    
    this.currentRoute = route;
    window.location.hash = route;
    
    const app = document.getElementById('app');
    if (app) {
      app.innerHTML = '';
      routes[route](app);
    }
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.getAttribute('data-route') === route) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  },
};
