const API_BASE = '/api';

const fetchOpts = { credentials: 'include' };

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, fetchOpts);
  return parseResponse(res);
}

export async function apiPost(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseResponse(res);
}

export async function apiPut(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseResponse(res);
}

export async function apiPatch(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseResponse(res);
}

export async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    method: 'DELETE',
  });
  return parseResponse(res);
}

export async function apiPostForm(path, formData) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

async function parseResponse(res) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      body.error || body.message || `Помилка ${res.status}`
    );
    err.status = res.status;
    err.errors = body.errors;
    throw err;
  }
  return body;
}
