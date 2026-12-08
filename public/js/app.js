const API = '/api';

// ---------- Helpers ----------
function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function money(n) {
  return '$' + Number(n).toFixed(2);
}

function toast(message, isError = false) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2200);
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (Auth.token) headers.Authorization = `Bearer ${Auth.token}`;

  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

// ---------- Auth ----------
const Auth = {
  get token() { return localStorage.getItem('token'); },
  get user() {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  },
  save(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  },
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.href = '/';
  },
};

// ---------- Cart (browser ki localStorage me) ----------
const Cart = {
  get items() {
    try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
  },
  save(items) {
    localStorage.setItem('cart', JSON.stringify(items));
    renderNav();
  },
  add(product, quantity = 1) {
    const items = this.items;
    const found = items.find((i) => i.productId === product.id);
    if (found) {
      found.quantity = Math.min(found.quantity + quantity, product.stock);
    } else {
      items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity,
      });
    }
    this.save(items);
  },
  count() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  },
};

// ---------- Navbar ----------
function renderNav() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const user = Auth.user;
  nav.innerHTML = `
    <div class="navbar-inner">
      <a href="/" class="logo">ShopEasy</a>
      <div class="nav-links">
        <a href="/">Home</a>
        <a href="/cart.html">Cart<span class="cart-badge">${Cart.count()}</span></a>
        ${user
          ? `<a href="/orders.html">My Orders</a>
             <button class="link-btn" id="logoutBtn">Logout</button>`
          : `<a href="/login.html">Login</a>
             <a href="/register.html">Register</a>`}
      </div>
    </div>`;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => Auth.logout());
}

document.addEventListener('DOMContentLoaded', renderNav);