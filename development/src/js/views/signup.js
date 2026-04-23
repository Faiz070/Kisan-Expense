import { showToast } from '../utils/toast.js';
import { storage } from '../utils/storage.js';

export async function renderSignup(container) {
  // Make the app container full screen for signup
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
          <!-- Left Side - Branding & Benefits -->
          <div class="hidden md:block text-white space-y-6">
            <div class="flex items-center space-x-4 mb-8">
              <img src="/assets/kisan.jpg" alt="KISAN Logo" class="h-24 w-24 rounded-full shadow-2xl border-4 border-white">
              <div>
                <h1 class="text-5xl font-bold mb-2">KISAN EXPENSE</h1>
                <p class="text-green-100 text-xl">Smart Farm Management System</p>
              </div>
            </div>

            <div class="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-6 border-2 border-white border-opacity-30">
              <h3 class="text-2xl font-bold mb-4">🌾 Why Choose KISAN EXPENSE?</h3>
              <ul class="space-y-3 text-green-50">
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Complete farm expense tracking</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Yield monitoring and analysis</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Profit calculation and insights</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Data-driven farming decisions</span>
                </li>
                <li class="flex items-start space-x-2">
                  <span class="text-xl">✓</span>
                  <span>Free and easy to use</span>
                </li>
              </ul>
            </div>

            <!-- Farming Quote -->
            <div class="bg-amber-500 bg-opacity-90 rounded-xl p-6 shadow-xl">
              <p class="text-white text-lg italic leading-relaxed">
                "The farmer has to be an optimist or he wouldn't still be a farmer."
              </p>
              <p class="text-white text-sm mt-2 text-right">— Will Rogers</p>
            </div>
          </div>

          <!-- Right Side - Signup Form -->
          <div class="bg-white rounded-2xl shadow-2xl p-8 md:p-10">
            <!-- Mobile Logo -->
            <div class="md:hidden text-center mb-6">
              <img src="/assets/kisan.jpg" alt="KISAN Logo" class="h-20 w-20 rounded-full shadow-lg mx-auto mb-3 border-4 border-green-500">
              <h1 class="text-3xl font-bold text-green-700">KISAN EXPENSE</h1>
              <p class="text-gray-600">Smart Farm Management</p>
            </div>

            <h2 class="text-3xl font-bold text-gray-800 mb-2 text-center">Create Your Farm Account 🌾</h2>
            <p class="text-gray-600 text-center mb-6">Start managing your farm finances today</p>

            <form id="signup-form" class="space-y-4">
              <div>
                <label for="signup-name" class="label">Full Name *</label>
                <input type="text" id="signup-name" class="input" placeholder="Enter your full name" required>
              </div>

              <div>
                <label for="signup-email" class="label">Email Address *</label>
                <input type="email" id="signup-email" class="input" placeholder="your@email.com" required>
              </div>

              <div>
                <label for="signup-password" class="label">Password *</label>
                <input type="password" id="signup-password" class="input" placeholder="Create a strong password" required minlength="6">
              </div>

              <div>
                <label for="signup-farm" class="label">Farm Name *</label>
                <input type="text" id="signup-farm" class="input" placeholder="Your farm's name" required>
              </div>

              <div>
                <label for="signup-location" class="label">Farm Location</label>
                <input type="text" id="signup-location" class="input" placeholder="City, State (optional)">
              </div>

              <div class="flex items-center space-x-2 pt-2">
                <input type="checkbox" id="signup-terms" class="w-4 h-4 text-green-600 rounded" required>
                <label for="signup-terms" class="text-sm text-gray-700">
                  I agree to the <a href="#" class="text-green-600 hover:underline">Terms of Service</a> and <a href="#" class="text-green-600 hover:underline">Privacy Policy</a>
                </label>
              </div>

              <div class="mt-6">
                <button type="submit" class="w-full btn btn-primary py-3 text-lg font-semibold">Create My Farm Account</button>
              </div>
            </form>

            <div class="mt-6 text-sm text-center">
              <span class="text-gray-600">Already have an account?</span>
              <button id="to-login" class="text-green-600 font-semibold ml-2 hover:underline">Login here</button>
            </div>

            <!-- Demo Account Option -->
            <div class="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <p class="text-sm text-green-800 text-center mb-2">Want to try first?</p>
              <button id="demo-account" class="w-full bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                Create Demo Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  setupSignupListeners();
}

function setupSignupListeners() {
  const form = document.getElementById('signup-form');
  const toLogin = document.getElementById('to-login');
  const demoBtn = document.getElementById('demo-account');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSignup();
  });

  toLogin.addEventListener('click', () => {
    window.location.hash = '#login';
  });

  demoBtn.addEventListener('click', () => {
    handleDemoSignup();
  });
}

function handleSignup() {
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-password').value;
  const farmName = document.getElementById('signup-farm').value.trim();
  const location = document.getElementById('signup-location').value.trim();

  if (!name || !email || !password || !farmName) {
    showToast('Please fill in all required fields', 'warning');
    return;
  }

  if (password.length < 6) {
    showToast('Password must be at least 6 characters long', 'warning');
    return;
  }

  const users = storage.get('users', []);
  const exists = users.find(u => u.email === email);
  if (exists) {
    showToast('An account with this email already exists. Please login.', 'warning');
    window.location.hash = '#login';
    return;
  }

  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    password,
    farmName,
    location: location || '',
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  storage.set('users', users);
  storage.set('currentUser', { name: newUser.name, email: newUser.email, farmName: newUser.farmName });

  showToast('Welcome to KISAN EXPENSE! Your farm account has been created.', 'success');
  setTimeout(() => { window.location.hash = '#home'; }, 600);
}

function handleDemoSignup() {
  const demoUser = {
    id: 'demo-' + Date.now().toString(),
    name: 'Demo Farmer',
    email: 'demo@kisan.com',
    password: 'demo123',
    farmName: 'Demo Farm',
    location: 'Sample City, State',
    createdAt: new Date().toISOString()
  };

  // Add to users list
  const users = storage.get('users', []);
  users.push(demoUser);
  storage.set('users', users);

  // Set as current user
  storage.set('currentUser', {
    name: demoUser.name,
    email: demoUser.email,
    farmName: demoUser.farmName
  });

  showToast('Demo account created! Welcome to KISAN EXPENSE.', 'success');
  setTimeout(() => { window.location.hash = '#home'; }, 600);
}

export default renderSignup;
