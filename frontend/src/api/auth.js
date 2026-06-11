import { apiGet, apiPost } from './client.js';

export function register(data) {
  return apiPost('/auth/register', data);
}

export function login(data) {
  return apiPost('/auth/login', data);
}

export function logout() {
  return apiPost('/auth/logout');
}

export function fetchMe() {
  return apiGet('/auth/me');
}
