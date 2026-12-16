/* auth.js - shared helpers, page guard, login, registration and logout.
   Load this file FIRST on every page (at the end of <body>). */

var API_BASE = '/api';
var USER_KEY = 'dl_user';    // localStorage key for the student session
var ADMIN_KEY = 'dl_admin';  // localStorage key for the admin session

/* ---------- storage helpers ---------- */
function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}
function getUser() { return readStore(USER_KEY); }
function getAdmin() { return readStore(ADMIN_KEY); }

/* ---------- small UI helpers ---------- */
function showMessage(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = 'message ' + (type || 'info');
  el.hidden = false;
}
function hideMessage(el) {
  if (!el) return;
  el.textContent = '';
  el.hidden = true;
}
function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function formatDate(value) {
  return value ? String(value).slice(0, 10) : '-';
}
function byId(id) { return document.getElementById(id); }

/* ---------- API helper ---------- */
// options: { method, body, role: 'user' | 'admin' }  (role adds the login token)
async function apiRequest(path, options) {
  options = options || {};
  var headers = { 'Content-Type': 'application/json' };
  var session = options.role === 'admin' ? getAdmin() : (options.role === 'user' ? getUser() : null);
  if (session && session.token) headers['Authorization'] = 'Bearer ' + session.token;

  var response;
  try {
    response = await fetch(API_BASE + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch (e) {
    return { ok: false, status: 0, data: { message: 'Cannot reach the server. Please make sure the backend is running.' } };
  }

  var data = {};
  try { data = await response.json(); } catch (e) { data = {}; }

  // Session expired / invalid token -> back to the matching login page
  if (response.status === 401 && options.role) {
    localStorage.removeItem(options.role === 'admin' ? ADMIN_KEY : USER_KEY);
    window.location.href = options.role === 'admin' ? 'admin-login.html' : 'index.html';
  }
  return { ok: response.ok, status: response.status, data: data };
}

/* ---------- page guard ---------- */
// <body data-role="user"> or <body data-role="admin"> marks a protected page.
var SESSION_OK = true;
(function guardPage() {
  var role = document.body.getAttribute('data-role');
  if (role === 'user' && !getUser()) {
    SESSION_OK = false;
    window.location.replace('index.html');
  } else if (role === 'admin' && !getAdmin()) {
    SESSION_OK = false;
    window.location.replace('admin-login.html');
  }
})();

/* ---------- logout buttons ---------- */
(function wireLogout() {
  var userLogout = byId('logoutBtn');
  if (userLogout) {
    userLogout.addEventListener('click', function () {
      localStorage.removeItem(USER_KEY);
      window.location.href = 'index.html';
    });
  }
  var adminLogout = byId('adminLogoutBtn');
  if (adminLogout) {
    adminLogout.addEventListener('click', function () {
      localStorage.removeItem(ADMIN_KEY);
      window.location.href = 'admin-login.html';
    });
  }
})();

/* ---------- login page (index.html) ---------- */
function initLoginPage() {
  var form = byId('loginForm');
  var errorBox = byId('loginError');
  var button = byId('loginBtn');

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    hideMessage(errorBox);

    var email = byId('email').value.trim();
    var password = byId('password').value;
    if (!email || !password) {
      showMessage(errorBox, 'Please fill all required fields', 'error');
      return;
    }

    button.disabled = true;
    var res = await apiRequest('/login', { method: 'POST', body: { email: email, password: password } });
    button.disabled = false;

    if (!res.ok) {
      showMessage(errorBox, res.data.message || 'Login failed', 'error');
      return;
    }
    localStorage.setItem(USER_KEY, JSON.stringify({
      token: res.data.token,
      id: res.data.user.id,
      name: res.data.user.name,
      email: res.data.user.email
    }));
    window.location.href = 'dashboard.html';
  });
}

/* ---------- registration page (register.html) ---------- */
function initRegisterPage() {
  var form = byId('registerForm');
  var messageBox = byId('registrationMessage');
  var button = byId('registerBtn');
  var goToLogin = byId('goToLoginLink');

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    hideMessage(messageBox);
    goToLogin.hidden = true;

    var fields = {
      name: byId('fullName').value.trim(),
      email: byId('email').value.trim(),
      password: byId('password').value,
      confirmPassword: byId('confirmPassword').value,
      phone: byId('phone').value.trim()
    };

    var error = validateRegistration(fields);
    if (error) {
      showMessage(messageBox, error, 'error');
      return;
    }

    button.disabled = true;
    var res = await apiRequest('/register', { method: 'POST', body: fields });
    button.disabled = false;

    if (!res.ok) {
      showMessage(messageBox, res.data.message || 'Registration failed', 'error');
      return;
    }
    showMessage(messageBox, res.data.message, 'success');
    goToLogin.hidden = false;
    form.reset();
  });
}

// Same rules as the server, so the message shows instantly
function validateRegistration(f) {
  if (!f.name || !f.email || !f.password || !f.confirmPassword || !f.phone) {
    return 'Please fill all required fields';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
    return 'Please enter a valid email address';
  }
  if (f.password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  if (f.password !== f.confirmPassword) {
    return 'Password does not match';
  }
  if (!/^[0-9+\-\s]{7,15}$/.test(f.phone)) {
    return 'Please enter a valid phone number';
  }
  return '';
}

/* ---------- start ---------- */
(function startAuthPages() {
  var page = document.body.getAttribute('data-page');
  if (page === 'login') initLoginPage();
  if (page === 'register') initRegisterPage();
})();
