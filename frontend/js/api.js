const API_BASE = 'http://localhost:3001/api';

function getToken() {
  return localStorage.getItem('sb_token');
}

function setToken(token) {
  localStorage.setItem('sb_token', token);
}

function clearToken() {
  localStorage.removeItem('sb_token');
  localStorage.removeItem('sb_user');
}

function setUser(user) {
  localStorage.setItem('sb_user', JSON.stringify(user));
}

function getUser() {
  try { return JSON.parse(localStorage.getItem('sb_user')); } catch { return null; }
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) throw new Error(data.error || `Erreur ${response.status}`);
  return data;
}
