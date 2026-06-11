import { apiGet, apiPost } from './client.js';

export function createApplication(data) {
  return apiPost('/applications', data);
}

export function fetchMyApplications() {
  return apiGet('/applications/mine');
}
