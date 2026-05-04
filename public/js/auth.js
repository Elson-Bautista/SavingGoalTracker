// Shared auth utilities
function getToken() { return localStorage.getItem('sgt_token'); }
function getUser() {
  try { return JSON.parse(localStorage.getItem('sgt_user')); } catch { return null; }
}
function logout() {
  localStorage.removeItem('sgt_token');
  localStorage.removeItem('sgt_user');
  location.href = 'login.html';
}

// Redirect if already logged in (for auth pages)
if (getToken()) {
  if (!location.pathname.includes('dashboard')) location.href = 'dashboard.html';
}
