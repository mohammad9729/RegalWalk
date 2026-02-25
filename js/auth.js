// ===== RegalWalk Auth System =====
// Handles: register, login, logout, navbar state

document.addEventListener('DOMContentLoaded', () => {
  updateLoginButton();
  setupAuthModal();
});

function updateLoginButton() {
  const user = getLoggedInUser();
  const loginBtns = document.querySelectorAll('.login-btn-wrapper');

  loginBtns.forEach(wrapper => {
    if (user) {
      const orders = window.CartSystem ? window.CartSystem.getOrders(user.email) : [];
      const ordersHtml = orders.length > 0
        ? orders.slice(-3).reverse().map(o => `
            <div class="order-item-mini">
              <div class="d-flex justify-content-between mb-1">
                <span class="order-id">${o.id}</span>
                <span class="small text-muted">${o.date}</span>
              </div>
              <div class="d-flex justify-content-between mb-1">
                <span class="small fw-bold">${o.items.length} Items</span>
                <span class="order-total small">$${o.total}</span>
              </div>
              <div class="extra-small text-success fw-bold">
                <i class="fas fa-truck me-1"></i>Est. Delivery: ${o.deliveryDate || '5 Days'}
              </div>
            </div>
          `).join('')
        : '<p class="text-muted small text-center py-2">No orders yet.</p>';

      wrapper.innerHTML = `
        <div class="dropdown">
          <button class="btn btn-outline-custom dropdown-toggle px-4 d-flex align-items-center gap-2" 
                  type="button" data-bs-toggle="dropdown">
            <i class="fas fa-user-circle fs-5"></i>
            <span>${user.name.split(' ')[0]}</span>
          </button>
          <div class="dropdown-menu dropdown-menu-end profile-dropdown p-4 shadow-lg border-0 rounded-4">
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" 
                   style="width: 45px; height: 45px; font-size: 1.2rem; background: var(--primary-color) !important">
                ${user.name.charAt(0)}
              </div>
              <div>
                <h6 class="mb-0 fw-bold">${user.name}</h6>
                <p class="text-muted extra-small mb-0">${user.email}</p>
              </div>
            </div>
            
            <h6 class="extra-small text-uppercase fw-bold text-muted ls-1 mb-3">Recent Orders</h6>
            <div class="mb-4">
              ${ordersHtml}
            </div>

            <hr class="opacity-10 mb-3">
            <button class="btn btn-danger w-100 rounded-pill py-2 small fw-bold" onclick="logoutUser()">
              <i class="fas fa-sign-out-alt me-2"></i>Sign Out
            </button>
          </div>
        </div>`;
    } else {
      wrapper.innerHTML = `
        <button type="button" class="btn btn-primary-custom" data-bs-toggle="modal" data-bs-target="#loginModal">
          Login
        </button>`;
    }
  });
}

function setupAuthModal() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const users = getUsers();
      const match = users.find(u => u.email === email && u.password === password);

      if (match) {
        localStorage.setItem('rw_loggedIn', JSON.stringify({ name: match.name, email: match.email }));
        closeModal();
        updateLoginButton();
        showToast(`Welcome back, ${match.name}!`);
      } else {
        showLoginError('Incorrect email or password. Please try again.');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const users = getUsers();

      if (users.find(u => u.email === email)) {
        showRegisterError('An account with this email already exists.');
        return;
      }

      users.push({ name, email, password });
      localStorage.setItem('rw_users', JSON.stringify(users));
      localStorage.setItem('rw_loggedIn', JSON.stringify({ name, email }));
      closeModal();
      updateLoginButton();
      showToast(`Account created! Welcome, ${name}!`);
    });
  }
}

function logoutUser() {
  localStorage.removeItem('rw_loggedIn');
  updateLoginButton();
  showToast('You have been logged out.');
}

function getLoggedInUser() {
  const data = localStorage.getItem('rw_loggedIn');
  return data ? JSON.parse(data) : null;
}

function getUsers() {
  const data = localStorage.getItem('rw_users');
  return data ? JSON.parse(data) : [];
}

function closeModal() {
  const modal = document.getElementById('loginModal');
  if (modal) {
    const bsModal = bootstrap.Modal.getInstance(modal);
    if (bsModal) bsModal.hide();
  }
}

function showLoginError(msg) {
  const el = document.getElementById('loginError');
  if (el) { el.textContent = msg; el.classList.remove('d-none'); }
}

function showRegisterError(msg) {
  const el = document.getElementById('registerError');
  if (el) { el.textContent = msg; el.classList.remove('d-none'); }
}

// Hide errors when switching tabs
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener('shown.bs.tab', () => {
      document.querySelectorAll('.auth-error').forEach(el => el.classList.add('d-none'));
    });
  });
});
