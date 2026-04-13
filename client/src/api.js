const BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiPost(path, body, isFormData = false) {
  const headers = { ...authHeaders() };
  let fetchBody;
  if (isFormData) {
    fetchBody = body; // FormData — browser sets Content-Type with boundary
  } else {
    headers['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers,
    body: fetchBody,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function apiGet(path) {
  const headers = { ...authHeaders() };
  const res = await fetch(`${BASE}${path}`, { headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const authApi = {
  register: (email, password) => apiPost('/auth/register', { email, password }),
  login: (email, password) => apiPost('/auth/login', { email, password }),
};

export const analyzeApi = {
  analyze: (formData) => apiPost('/analyze', formData, true),
};

export const inspireApi = {
  inspire: (jobTitle, requirements) => apiPost('/inspire', { jobTitle, requirements }),
};

export const historyApi = {
  list: () => apiGet('/history'),
  get: (id) => apiGet(`/history/${id}`),
};
