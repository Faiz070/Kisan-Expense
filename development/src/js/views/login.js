import { showToast } from '../utils/toast.js';
import { storage } from '../utils/storage.js';

export async function renderLogin(container) {
    // Make the app container full screen for login
    const app = document.getElementById('app');
    if (app) {
      app.className = 'min-h-screen flex items-center justify-center';
    }
    
    container.innerHTML = `
    <div class="w-full min-h-screen bg-gradient-to-br from-green-600 via-green-500 to-emerald-600 flex items-center justify-center px-4 py-8 relative overflow-hidden">
      <!-- Decorative Background Elements -->
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-10 left-10 text-9xl">🌾</div>
        <div class="absolute top-40 right-20 text-8xl">🌱</div>
        <div class="absolute bottom-20 left-20 text-9xl">🌻</div>
        <div class="absolute bottom-40 right-10 text-8xl">🌾</div>
        <div class="absolute top-1/2 left-1/3 text-7xl">🍃</div>
      </div>

      <div class="w-full max-w-5xl relative z-10">
        <div class="grid md:grid-cols-2 gap-8 items-center">
          <!-- Left Side - Branding & Info -->
          <div class="hidden md:block text-white space-y-6">
            <div class="flex items-center space-x-4 mb-8">
              <img src="/assets/kisan.jpg" alt="KISAN Logo" class="h-24 w-24 rounded-full shadow-2xl border-4 border-white">
              <div>
                <h1 class="text-5xl font-bold mb-2">KISAN EXPENSE</h1>
                <p class="text-green-100 text-xl">Farm Management System</p>
              </div>
            </div>
            
            <div class="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-6 border-2 border-white border-opacity-30">
              <h3 class="text-2xl font-bold mb-4">🌾 Empowering Farmers</h3>
              <p class="text-green-50 leading-relaxed mb-4">
                Join thousands of farmers who are transforming their agricultural practices with smart expense tracking and data-driven decisions.
              </p>
              <ul class="space-y-3 text-green-50">
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Track expenses and yields effortlessly</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Analyze profitability by crop and season</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Make informed farming decisions</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Access insights and reports anytime</span>
                </li>
              </ul>
            </div>

            <!-- Motivational Quote -->
            <div class="bg-amber-500 bg-opacity-90 rounded-xl p-6 shadow-xl">
              <p class="text-white text-lg italic leading-relaxed">
                "Agriculture is our wisest pursuit, because it will in the end contribute most to real wealth, good morals, and happiness."
              </p>
              <p class="text-white text-sm mt-2 text-right">— Thomas Jefferson</p>
            </div>
          </div>

          <!-- Right Side - Login Form -->
          <div class="bg-white rounded-2xl shadow-2xl p-8 md:p-10">
            <!-- Mobile Logo -->
            <div class="md:hidden text-center mb-6">
              <img src="/assets/kisan.jpg" alt="KISAN Logo" class="h-20 w-20 rounded-full shadow-lg mx-auto mb-3 border-4 border-green-500">
              <h1 class="text-3xl font-bold text-green-700">KISAN EXPENSE</h1>
              <p class="text-gray-600">Farm Management System</p>
            </div>

            <h2 class="text-3xl font-bold text-gray-800 mb-2 text-center">Welcome Back! 🌾</h2>
            <p class="text-gray-600 text-center mb-6">Sign in to manage your farm</p>
          
          <form id="login-form" class="space-y-4">
            <div>
              <label for="farmer-email" class="label">Email Address *</label>
              <input type="email" id="farmer-email" class="input" placeholder="your@email.com" required>
            </div>

            <div>
              <label for="farmer-password" class="label">Password *</label>
              <input type="password" id="farmer-password" class="input" placeholder="Enter your password" required>
            </div>

            <div class="flex items-center space-x-2 pt-2">
              <input type="checkbox" id="remember-me" class="w-4 h-4 text-green-600 rounded">
              <label for="remember-me" class="text-sm text-gray-700">Remember me</label>
            </div>

            <button type="submit" class="w-full btn btn-primary py-3 text-lg font-semibold mt-6">
              Login to Your Account
            </button>
          </form>

          <!-- Demo Button -->
          <div class="mt-6 text-center border-t pt-6">
            <p class="text-gray-600 text-sm mb-3">Want to try demo first?</p>
            <button id="demo-login-btn" class="w-full px-4 py-2 border-2 border-green-600 text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors">
              Try Demo
            </button>
          </div>
        </div>

        <!-- Footer -->
        <div class="text-center mt-8 text-white text-sm relative z-10">
          <p class="font-semibold">&copy; 2025 KISAN EXPENSE. All rights reserved.</p>
          <p class="mt-2 text-green-100">Empowering farmers with smart expense tracking 🌱</p>
          <div class="mt-4 flex justify-center space-x-4 text-xs">
            <span class="bg-white bg-opacity-20 px-3 py-1 rounded-full">Trusted by 10,000+ Farmers</span>
            <span class="bg-white bg-opacity-20 px-3 py-1 rounded-full">100% Free to Use</span>
          </div>
        </div>
      </div>
    </div>
  `;

    setupLoginEventListeners();
}

function setupLoginEventListeners() {
    const loginForm = document.getElementById('login-form');
    const demoBtn = document.getElementById('demo-login-btn');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleLogin();
    });

    demoBtn.addEventListener('click', () => {
        handleDemoLogin();
    });
}

function handleLogin() {
  const email = document.getElementById('farmer-email').value.trim().toLowerCase();
  const password = document.getElementById('farmer-password').value;
  const rememberMe = document.getElementById('remember-me').checked;

  if (!email || !password) {
    showToast('Please fill in all fields', 'warning');
    return;
  }

  // Check against registered users (if any)
  const users = storage.get('users', []);
  const existing = users.find(u => u.email === email && u.password === password);

  if (!existing) {
    showToast('Invalid email or password. Please check your credentials.', 'error');
    return;
  }

  // Store user info (public info only)
  const user = {
    name: existing.name,
    email: existing.email,
    farmName: existing.farmName,
    loginTime: new Date().toISOString(),
  };

  storage.set('currentUser', user);
  if (rememberMe) {
    storage.set('rememberMe', true);
  }

  showToast(`Welcome back, ${user.name}! 🌾`, 'success');

  // Navigate to home page
  setTimeout(() => {
    window.location.hash = '#home';
  }, 500);
}

function handleDemoLogin() {
    const demoUser = {
        name: 'Demo Farmer',
        email: 'demo@kisan.com',
        farmName: 'Demo Farm',
        loginTime: new Date().toISOString(),
    };

    storage.set('currentUser', demoUser);
    showToast('Demo mode activated! 🎯', 'success');

    setTimeout(() => {
        window.location.hash = '#home';
    }, 500);
}

export function isUserLoggedIn() {
    return storage.get('currentUser') !== null;
}

export function getCurrentUser() {
    return storage.get('currentUser');
}

export function logout() {
    storage.remove('currentUser');
    storage.remove('rememberMe');
    window.location.hash = '#login';
    showToast('You have been logged out', 'info');
}
