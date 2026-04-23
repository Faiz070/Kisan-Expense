import { storage } from '../utils/storage.js';
import { formatters } from '../utils/formatters.js';
import { showToast } from '../utils/toast.js';

export async function renderHome(container) {
  const user = storage.get('currentUser');
  
  const expenses = storage.get('expenses', []);
  const yields = storage.get('yields', []);

  // Calculate statistics
  const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.quantity * exp.unitPrice), 0);
  const totalRevenue = yields.reduce((sum, yld) => sum + (yld.amount * yld.pricePerUnit), 0);
  const netProfit = totalRevenue - totalExpenses;

  container.innerHTML = `
    <div class="space-y-8">
      <!-- Hero Banner Section -->
      <div class="relative bg-gradient-to-r from-green-700 via-green-600 to-emerald-600 rounded-2xl overflow-hidden shadow-2xl">
        <div class="absolute inset-0 bg-black opacity-20"></div>
        <div class="relative z-10 grid md:grid-cols-2 gap-8 p-8 md:p-12">
          <div class="flex flex-col justify-center text-white">
            <h1 class="text-5xl font-bold mb-4">Welcome${user ? `, ${user.name}` : ' to KISAN EXPENSE'}! 🌾</h1>
            ${user ? `
              <p class="text-green-100 text-xl mb-2">Farm: <span class="font-semibold">${user.farmName}</span></p>
              <p class="text-green-100 text-sm mb-4">Email: ${user.email}</p>
            ` : `
              <p class="text-green-100 text-xl mb-4">Empowering Farmers with Smart Expense Tracking</p>
            `}
            <p class="text-green-50 text-lg leading-relaxed mb-6">
              Track your farming expenses, monitor yields, and maximize profits with our comprehensive farm management system.
            </p>
            ${user ? `
              <button id="logout-btn" class="self-start bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-lg">
                Logout
              </button>
            ` : `
              <button onclick="window.location.hash='#login'" class="self-start bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-lg">
                Get Started
              </button>
            `}
          </div>
          <div class="hidden md:flex items-center justify-center">
            <div class="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 border-2 border-white border-opacity-30">
              <img src="/assets/kisan.jpg" alt="Farming" class="rounded-lg shadow-xl w-full h-64 object-cover">
            </div>
          </div>
        </div>
      </div>

      <!-- Agriculture Information Banner -->
      <div class="bg-gradient-to-r from-amber-50 via-yellow-50 to-green-50 rounded-xl p-6 border-2 border-amber-200 shadow-md">
        <div class="flex items-start space-x-4">
          <div class="text-5xl">🌱</div>
          <div class="flex-1">
            <h3 class="text-2xl font-bold text-green-800 mb-2">About Modern Agriculture</h3>
            <p class="text-gray-700 leading-relaxed">
              Agriculture is the backbone of our economy, feeding billions worldwide. Modern farming combines traditional wisdom with technology to increase productivity, reduce waste, and ensure sustainable food production for future generations. Smart expense tracking helps farmers make data-driven decisions for better profitability.
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Statistics -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Total Expenses Card -->
        <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-semibold">Total Expenses</p>
              <p class="text-3xl font-bold text-red-600 mt-2">${formatters.currency(totalExpenses)}</p>
            </div>
            <div class="text-4xl text-red-200">💰</div>
          </div>
        </div>

        <!-- Total Revenue Card -->
        <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-semibold">Total Revenue</p>
              <p class="text-3xl font-bold text-green-600 mt-2">${formatters.currency(totalRevenue)}</p>
            </div>
            <div class="text-4xl text-green-200">📈</div>
          </div>
        </div>

        <!-- Net Profit Card -->
        <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-amber-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-semibold">Net Profit</p>
              <p class="text-3xl font-bold ${netProfit >= 0 ? 'text-amber-600' : 'text-red-600'} mt-2">${formatters.currency(netProfit)}</p>
            </div>
            <div class="text-4xl">${netProfit >= 0 ? '✨' : '⚠️'}</div>
          </div>
        </div>

        <!-- Total Records Card -->
        <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-semibold">Total Records</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">${expenses.length + yields.length}</p>
            </div>
            <div class="text-4xl text-blue-200">📊</div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div>
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button onclick="window.location.hash='#expenses'" class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg hover:scale-105 transition-all text-center cursor-pointer group">
            <div class="text-4xl mb-2 group-hover:scale-110 transition-transform">💸</div>
            <h3 class="font-bold text-gray-800">Add Expense</h3>
            <p class="text-sm text-gray-500 mt-1">Record new costs</p>
          </button>

          <button onclick="window.location.hash='#yields'" class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg hover:scale-105 transition-all text-center cursor-pointer group">
            <div class="text-4xl mb-2 group-hover:scale-110 transition-transform">🌱</div>
            <h3 class="font-bold text-gray-800">Add Yield</h3>
            <p class="text-sm text-gray-500 mt-1">Log your harvest</p>
          </button>

          <button onclick="window.location.hash='#profit'" class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg hover:scale-105 transition-all text-center cursor-pointer group">
            <div class="text-4xl mb-2 group-hover:scale-110 transition-transform">📊</div>
            <h3 class="font-bold text-gray-800">View Profit</h3>
            <p class="text-sm text-gray-500 mt-1">Calculate earnings</p>
          </button>

          <button onclick="window.location.hash='#analytics'" class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg hover:scale-105 transition-all text-center cursor-pointer group">
            <div class="text-4xl mb-2 group-hover:scale-110 transition-transform">📈</div>
            <h3 class="font-bold text-gray-800">Analytics</h3>
            <p class="text-sm text-gray-500 mt-1">View insights</p>
          </button>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Recent Expenses -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h3 class="text-xl font-bold text-gray-800 mb-4">Recent Expenses</h3>
          <div class="space-y-3">
            ${expenses.length > 0 
              ? expenses.slice(-3).reverse().map(exp => `
                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border-l-4 border-red-500">
                  <div>
                    <p class="font-semibold text-gray-800">${exp.type}</p>
                    <p class="text-xs text-gray-500">${exp.field} - ${exp.crop}</p>
                  </div>
                  <p class="font-bold text-red-600">${formatters.currency(exp.quantity * exp.unitPrice)}</p>
                </div>
              `).join('')
              : '<p class="text-gray-500 text-center py-8">No expenses yet. Add one to get started!</p>'
            }
          </div>
        </div>

        <!-- Recent Yields -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h3 class="text-xl font-bold text-gray-800 mb-4">Recent Yields</h3>
          <div class="space-y-3">
            ${yields.length > 0
              ? yields.slice(-3).reverse().map(yld => `
                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border-l-4 border-green-500">
                  <div>
                    <p class="font-semibold text-gray-800">${yld.crop}</p>
                    <p class="text-xs text-gray-500">${yld.field} - ${yld.season}</p>
                  </div>
                  <p class="font-bold text-green-600">${formatters.currency(yld.amount * yld.pricePerUnit)}</p>
                </div>
              `).join('')
              : '<p class="text-gray-500 text-center py-8">No yields yet. Log your harvest!</p>'
            }
          </div>
        </div>
      </div>

      <!-- Farming Best Practices -->
      <div>
        <h2 class="text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <span class="text-4xl mr-3">🌾</span>
          Farming Best Practices
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
            <div class="text-4xl mb-4">💧</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">Water Management</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
              Implement drip irrigation and rainwater harvesting. Monitor soil moisture levels and irrigate during cooler hours to reduce evaporation. Proper water management can increase yields by 40%.
            </p>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
            <div class="text-4xl mb-4">🔄</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">Crop Rotation</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
              Rotate crops seasonally to maintain soil health and reduce pest buildup. Follow legumes with cereals to naturally replenish nitrogen. This practice improves soil fertility by 30%.
            </p>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-amber-500 hover:shadow-xl transition-shadow">
            <div class="text-4xl mb-4">🌱</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">Soil Health</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
              Test soil regularly and add organic matter. Use cover crops to prevent erosion and improve soil structure. Healthy soil is the foundation of productive farming.
            </p>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
            <div class="text-4xl mb-4">🐛</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">Pest Management</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
              Use integrated pest management (IPM) combining biological, cultural, and chemical methods. Monitor pest populations regularly and use pesticides only when necessary.
            </p>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
            <div class="text-4xl mb-4">🌾</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">Seed Selection</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
              Choose high-quality, disease-resistant seeds suited to your climate. Consider hybrid varieties for better yields. Good seeds can increase productivity by 20-25%.
            </p>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-shadow">
            <div class="text-4xl mb-4">📊</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">Record Keeping</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
              Maintain detailed records of expenses, yields, and farming activities. Use data to make informed decisions and identify areas for improvement and cost savings.
            </p>
          </div>
        </div>
      </div>

      <!-- Seasonal Farming Calendar -->
      <div class="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-8 shadow-lg border-2 border-green-200">
        <h2 class="text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <span class="text-4xl mr-3">📅</span>
          Seasonal Farming Calendar
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="bg-white rounded-lg p-5 shadow-md">
            <div class="flex items-center mb-3">
              <span class="text-3xl mr-2">🌸</span>
              <h3 class="text-xl font-bold text-pink-600">Spring</h3>
            </div>
            <ul class="space-y-2 text-sm text-gray-700">
              <li>• Plant summer crops</li>
              <li>• Prepare soil beds</li>
              <li>• Apply fertilizers</li>
              <li>• Start irrigation systems</li>
            </ul>
          </div>

          <div class="bg-white rounded-lg p-5 shadow-md">
            <div class="flex items-center mb-3">
              <span class="text-3xl mr-2">☀️</span>
              <h3 class="text-xl font-bold text-yellow-600">Summer</h3>
            </div>
            <ul class="space-y-2 text-sm text-gray-700">
              <li>• Monitor crop growth</li>
              <li>• Pest control measures</li>
              <li>• Regular irrigation</li>
              <li>• Harvest early crops</li>
            </ul>
          </div>

          <div class="bg-white rounded-lg p-5 shadow-md">
            <div class="flex items-center mb-3">
              <span class="text-3xl mr-2">🍂</span>
              <h3 class="text-xl font-bold text-orange-600">Autumn</h3>
            </div>
            <ul class="space-y-2 text-sm text-gray-700">
              <li>• Main harvest season</li>
              <li>• Store produce properly</li>
              <li>• Plant winter crops</li>
              <li>• Soil preparation</li>
            </ul>
          </div>

          <div class="bg-white rounded-lg p-5 shadow-md">
            <div class="flex items-center mb-3">
              <span class="text-3xl mr-2">❄️</span>
              <h3 class="text-xl font-bold text-blue-600">Winter</h3>
            </div>
            <ul class="space-y-2 text-sm text-gray-700">
              <li>• Maintain equipment</li>
              <li>• Plan next season</li>
              <li>• Protect crops from frost</li>
              <li>• Review farm records</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Crop Information -->
      <div>
        <h2 class="text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <span class="text-4xl mr-3">🌽</span>
          Popular Crops Information
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            <div class="bg-gradient-to-r from-yellow-400 to-yellow-500 h-32 flex items-center justify-center">
              <span class="text-7xl">🌾</span>
            </div>
            <div class="p-6">
              <h3 class="text-xl font-bold text-gray-800 mb-2">Wheat</h3>
              <p class="text-gray-600 text-sm mb-3">
                A staple cereal crop grown worldwide. Requires moderate water and thrives in cool climates.
              </p>
              <div class="text-xs text-gray-500 space-y-1">
                <p><strong>Season:</strong> Rabi (Winter)</p>
                <p><strong>Duration:</strong> 120-150 days</p>
                <p><strong>Water:</strong> Moderate</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            <div class="bg-gradient-to-r from-green-400 to-green-500 h-32 flex items-center justify-center">
              <span class="text-7xl">🌾</span>
            </div>
            <div class="p-6">
              <h3 class="text-xl font-bold text-gray-800 mb-2">Rice</h3>
              <p class="text-gray-600 text-sm mb-3">
                Primary food crop for half the world. Requires abundant water and warm climate.
              </p>
              <div class="text-xs text-gray-500 space-y-1">
                <p><strong>Season:</strong> Kharif (Monsoon)</p>
                <p><strong>Duration:</strong> 90-120 days</p>
                <p><strong>Water:</strong> High</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            <div class="bg-gradient-to-r from-orange-400 to-red-500 h-32 flex items-center justify-center">
              <span class="text-7xl">🌽</span>
            </div>
            <div class="p-6">
              <h3 class="text-xl font-bold text-gray-800 mb-2">Maize</h3>
              <p class="text-gray-600 text-sm mb-3">
                Versatile crop used for food, feed, and industrial purposes. Drought-resistant variety available.
              </p>
              <div class="text-xs text-gray-500 space-y-1">
                <p><strong>Season:</strong> Kharif & Rabi</p>
                <p><strong>Duration:</strong> 80-110 days</p>
                <p><strong>Water:</strong> Moderate</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Enhanced Tips Section -->
      <div class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-8 border-2 border-amber-200 shadow-lg">
        <h3 class="text-2xl font-bold text-amber-900 mb-6 flex items-center">
          <span class="text-3xl mr-3">💡</span>
          Smart Farm Management Tips
        </h3>
        <div class="grid md:grid-cols-2 gap-6">
          <div class="space-y-3">
            <div class="flex items-start space-x-3">
              <span class="text-2xl">✓</span>
              <div>
                <h4 class="font-bold text-amber-900">Track All Expenses</h4>
                <p class="text-sm text-amber-800">Monitor every cost to identify savings opportunities and improve profitability.</p>
              </div>
            </div>
            <div class="flex items-start space-x-3">
              <span class="text-2xl">✓</span>
              <div>
                <h4 class="font-bold text-amber-900">Record Yields Immediately</h4>
                <p class="text-sm text-amber-800">Log harvest data right away for accurate analysis and future planning.</p>
              </div>
            </div>
            <div class="flex items-start space-x-3">
              <span class="text-2xl">✓</span>
              <div>
                <h4 class="font-bold text-amber-900">Use Analytics</h4>
                <p class="text-sm text-amber-800">Leverage data insights to identify profitable crops and optimize resource allocation.</p>
              </div>
            </div>
          </div>
          <div class="space-y-3">
            <div class="flex items-start space-x-3">
              <span class="text-2xl">✓</span>
              <div>
                <h4 class="font-bold text-amber-900">Review Reports Regularly</h4>
                <p class="text-sm text-amber-800">Weekly or monthly reviews help optimize farming strategy and catch issues early.</p>
              </div>
            </div>
            <div class="flex items-start space-x-3">
              <span class="text-2xl">✓</span>
              <div>
                <h4 class="font-bold text-amber-900">Plan Ahead</h4>
                <p class="text-sm text-amber-800">Use historical data to forecast expenses and plan for seasonal variations.</p>
              </div>
            </div>
            <div class="flex items-start space-x-3">
              <span class="text-2xl">✓</span>
              <div>
                <h4 class="font-bold text-amber-900">Stay Updated</h4>
                <p class="text-sm text-amber-800">Keep learning about new farming techniques and technologies to stay competitive.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  setupHomeEventListeners();
}

function setupHomeEventListeners() {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      storage.remove('currentUser');
      storage.remove('rememberMe');
      showToast('You have been logged out', 'info');
      // re-render home to update UI
      window.location.hash = '#home';
    });
  }
}
