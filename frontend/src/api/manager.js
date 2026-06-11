import { apiDelete, apiGet, apiPatch, apiPost, apiPostForm, apiPut } from './client.js';

export function fetchDashboard() {
  return apiGet('/manager/dashboard');
}

export function fetchManagerCars() {
  return apiGet('/manager/cars');
}

export function fetchManagerCar(id) {
  return apiGet(`/manager/cars/${id}`);
}

export function createCar(data) {
  return apiPost('/manager/cars', data);
}

export function updateCar(id, data) {
  return apiPut(`/manager/cars/${id}`, data);
}

export function updateCarStatus(id, status) {
  return apiPatch(`/manager/cars/${id}/status`, { status });
}

export function deleteCar(id) {
  return apiDelete(`/manager/cars/${id}`);
}

export function uploadPhotos(files) {
  const form = new FormData();
  files.forEach((f) => form.append('photos', f));
  return apiPostForm('/manager/upload', form);
}

export function fetchManagerApplications(status = '') {
  const qs = status ? `?status=${status}` : '';
  return apiGet(`/manager/applications${qs}`);
}

export function updateApplication(id, data) {
  return apiPatch(`/manager/applications/${id}`, data);
}
