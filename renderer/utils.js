function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
    if (container.children.length === 0) {
      container.remove();
    }
  }, 3000);
}

function focusFirstInput(formId) {
  setTimeout(() => {
    const form = document.getElementById(formId);
    if (form) {
      const firstInput = form.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');
      if (firstInput) {
        firstInput.focus();
      }
    }
  }, 50);
}

function refocusApp() {
  setTimeout(() => {
    window.focus();
    document.body.click();
    const activeElement = document.activeElement;
    if (activeElement && activeElement.blur) {
      activeElement.blur();
    }
    const firstInput = document.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled])');
    if (firstInput) {
      firstInput.focus();
    }
  }, 100);
}