export function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  const toastClose = document.getElementById('toast-close');
  
  if (!toast || !toastMessage) return;
  
  // Set message
  toastMessage.textContent = message;
  
  // Set color based on type
  const toastContainer = toast.querySelector('div');
  if (toastContainer) {
    toastContainer.className = 'px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3';
    switch (type) {
      case 'success':
        toastContainer.classList.add('bg-green-600', 'text-white');
        break;
      case 'error':
        toastContainer.classList.add('bg-red-600', 'text-white');
        break;
      case 'warning':
        toastContainer.classList.add('bg-yellow-600', 'text-white');
        break;
      default:
        toastContainer.classList.add('bg-gray-800', 'text-white');
    }
  }
  
  // Show toast
  toast.classList.remove('hidden');
  
  // Auto hide after 5 seconds
  setTimeout(() => {
    hideToast();
  }, 5000);
  
  // Close button handler
  if (toastClose) {
    toastClose.onclick = hideToast;
  }
}

function hideToast() {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.classList.add('hidden');
  }
}
