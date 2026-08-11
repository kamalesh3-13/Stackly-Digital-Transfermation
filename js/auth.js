// ============ Mock front-end auth (no backend) ============
// NOTE: This is a client-side demo with no real backend or security.
// Login accepts any valid-looking email + any 6-digit password.
// Accounts created on the Sign up page (name/email/role) are remembered in
// this browser via localStorage, so logging back in with that same email
// returns you to the role (Admin or Employee) you signed up as.

const DT_SESSION_KEY = 'dt_currentUser';
const DT_ACCOUNTS_KEY = 'dt_accounts';

function dtSetSession(user) {
  sessionStorage.setItem(DT_SESSION_KEY, JSON.stringify(user));
}
function dtGetSession() {
  try { return JSON.parse(sessionStorage.getItem(DT_SESSION_KEY)); }
  catch (e) { return null; }
}
function dtLogout() {
  sessionStorage.removeItem(DT_SESSION_KEY);
  window.location.href = 'login.html';
}
function dtRequireAuth(requiredRole) {
  const user = dtGetSession();
  if (!user) { window.location.href = 'login.html'; return null; }
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = user.role === 'admin' ? 'admin-dashboard.html' : 'employee-dashboard.html';
    return null;
  }
  return user;
}
function dtGetAccounts() {
  try { return JSON.parse(localStorage.getItem(DT_ACCOUNTS_KEY)) || {}; }
  catch (e) { return {}; }
}
function dtSaveAccount(account) {
  const accounts = dtGetAccounts();
  accounts[account.email] = account;
  localStorage.setItem(DT_ACCOUNTS_KEY, JSON.stringify(accounts));
}
function dtDashboardUrlFor(role) {
  return role === 'admin' ? 'admin-dashboard.html' : 'employee-dashboard.html';
}

document.addEventListener('DOMContentLoaded', () => {

  // ---- Signup form ----
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('suName').value.trim();
      const email = document.getElementById('suEmail').value.trim().toLowerCase();
      const password = document.getElementById('suPassword').value;
      const role = document.getElementById('suRole').value;
      const note = document.getElementById('signupNote');

      let valid = true;
      valid = dtValidateField('suName', name.length >= 2 && /^[A-Za-z\u00C0-\u024F\s'-]+$/.test(name), 'Enter your full name (letters only)') && valid;
      valid = dtValidateField('suEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email address') && valid;
      valid = dtValidateField('suPassword', password.length >= 6, 'Password must be at least 6 characters') && valid;

      if (!valid) return;

      // Save the account (name/email/role) for this browser and sign the
      // person straight in so they land on the correct dashboard.
      dtSaveAccount({ name, email, role });
      dtSetSession({ name, email, role });
      note.textContent = 'Account created — redirecting…';
      note.classList.remove('bad'); note.classList.add('ok', 'show');
      setTimeout(() => {
        window.location.href = dtDashboardUrlFor(role);
      }, 600);
    });
  }

  // ---- Login form ----
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('liEmail').value.trim().toLowerCase();
      const password = document.getElementById('liPassword').value;
      const roleField = document.getElementById('liRole');
      const note = document.getElementById('loginNote');

      // Any properly formatted email + any 6-digit password is accepted.
      let valid = true;
      valid = dtValidateField('liEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email address') && valid;
      valid = dtValidateField('liPassword', /^\d{6}$/.test(password), 'Enter a 6-digit password') && valid;
      if (!valid) {
        note.textContent = 'Please fix the highlighted fields before continuing.';
        note.classList.remove('ok'); note.classList.add('bad', 'show');
        return;
      }

      // The account type picker on the login form decides which dashboard
      // this session lands on (demo only — no real per-account permission
      // check). If this email signed up before, keep its saved name.
      const accounts = dtGetAccounts();
      const existing = accounts[email];
      const name = existing ? existing.name : email.split('@')[0];
      const role = roleField ? roleField.value : (existing ? existing.role : 'employee');

      note.textContent = 'Signed in — redirecting…';
      note.classList.remove('bad'); note.classList.add('ok', 'show');
      dtSetSession({ name, email, role });
      setTimeout(() => {
        window.location.href = dtDashboardUrlFor(role);
      }, 700);
    });
  }

  // ---- Forgot password form ----
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('fpEmail').value.trim().toLowerCase();
      const note = document.getElementById('forgotNote');
      const valid = dtValidateField('fpEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email address');
      if (!valid) {
        note.textContent = 'Please enter a valid email address.';
        note.classList.remove('ok'); note.classList.add('bad', 'show');
        return;
      }
      // Demo only — no real email is sent. Same message either way so we
      // don't reveal whether an account exists for this address.
      note.textContent = "If an account exists for that email, we've sent reset instructions. (Demo only — no backend yet.)";
      note.classList.remove('bad'); note.classList.add('ok', 'show');
      forgotForm.reset();
    });
  }

  // ---- Logout buttons ----
  document.querySelectorAll('[data-logout]').forEach(btn => {
    btn.addEventListener('click', dtLogout);
  });
});

function dtValidateField(id, isValid, message) {
  const input = document.getElementById(id);
  if (!input) return true;
  const field = input.closest('.field');
  const errorEl = field ? field.querySelector('.error-msg') : null;
  if (!isValid) {
    if (field) field.classList.add('has-error');
    if (errorEl) errorEl.textContent = message;
  } else {
    if (field) field.classList.remove('has-error');
  }
  return isValid;
}
