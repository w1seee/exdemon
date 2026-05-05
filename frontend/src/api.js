const API_URL = 'http://localhost:3000/api';

function getToken() {
  return localStorage.getItem('token');
}

function getAuthHeaders() {
  const token = getToken();
  if (!token) return {};
  return { Authorization: 'Bearer ' + token };
}

export async function registerUser(data) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res;
}

export async function loginUser(data) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res;
}

export async function getCourses() {
  const res = await fetch(`${API_URL}/applications/courses`);
  return res.json();
}

export async function createApplication(data) {
  const res = await fetch(`${API_URL}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(data)
  });
  return res;
}

export async function getMyApplications() {
  const res = await fetch(`${API_URL}/applications/my`, {
    headers: getAuthHeaders()
  });
  return res.json();
}

export async function createReview(data) {
  const res = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(data)
  });
  return res;
}

export async function getAdminApplications(params = {}) {
  const q = new URLSearchParams(params);
  const res = await fetch(`${API_URL}/admin/applications?` + q.toString(), {
    headers: getAuthHeaders()
  });
  return res.json();
}

export async function updateApplicationStatus(id, status) {
  const res = await fetch(`${API_URL}/admin/applications/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify({ status })
  });
  return res;
}