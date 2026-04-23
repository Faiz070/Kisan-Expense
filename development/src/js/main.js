import { router } from './router.js';
import { apiService } from './services/api.js';
import { showToast } from './utils/toast.js';
import { storage } from './utils/storage.js';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  // Setup navigation
  setupNavigation();
  
  // Setup auth buttons
  setupAuthButtons();
  
  // Initialize router
  router.init();
  
  // Setup mobile menu toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', !isHidden);
    });
  }
  
  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      mobileMenu.classList.add('hidden');
    }
  });
});

function setupNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const route = link.getAttribute('data-route');
      router.navigate(route);
      
      // Update active state
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function setupAuthButtons() {
  const signupBtn = document.getElementById('signup-btn');
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn-nav');
  const mobileSignupBtn = document.getElementById('mobile-signup-btn');
  const mobileLoginBtn = document.getElementById('mobile-login-btn');
  const mobileLogoutBtn = document.getElementById('mobile-logout-btn');

  function updateAuthUI() {
    const user = storage.get('currentUser');
    if (user) {
      signupBtn?.classList.add('hidden');
      loginBtn?.classList.add('hidden');
      logoutBtn?.classList.remove('hidden');
      mobileSignupBtn?.classList.add('hidden');
      mobileLoginBtn?.classList.add('hidden');
      mobileLogoutBtn?.classList.remove('hidden');
    } else {
      signupBtn?.classList.remove('hidden');
      loginBtn?.classList.remove('hidden');
      logoutBtn?.classList.add('hidden');
      mobileSignupBtn?.classList.remove('hidden');
      mobileLoginBtn?.classList.remove('hidden');
      mobileLogoutBtn?.classList.add('hidden');
    }
  }

  signupBtn?.addEventListener('click', () => {
    router.navigate('signup');
  });

  loginBtn?.addEventListener('click', () => {
    router.navigate('login');
  });

  logoutBtn?.addEventListener('click', () => {
    storage.remove('currentUser');
    storage.remove('rememberMe');
    showToast('Logged out successfully', 'info');
    updateAuthUI();
    router.navigate('home');
  });

  mobileSignupBtn?.addEventListener('click', () => {
    router.navigate('signup');
  });

  mobileLoginBtn?.addEventListener('click', () => {
    router.navigate('login');
  });

  mobileLogoutBtn?.addEventListener('click', () => {
    storage.remove('currentUser');
    storage.remove('rememberMe');
    showToast('Logged out successfully', 'info');
    updateAuthUI();
    router.navigate('home');
  });

  updateAuthUI();
  window.addEventListener('hashchange', updateAuthUI);
}

// Global error handler
window.addEventListener('error', (e) => {
  console.error('Global error:', e);
  showToast('An error occurred. Please try again.', 'error');
});

// Export for use in other modules
window.app = {
  router,
  apiService,
  showToast,
  storage,
};

