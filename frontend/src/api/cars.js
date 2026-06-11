import { apiGet } from './client.js';

export function fetchCars(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value != null) search.set(key, value);
  });
  const qs = search.toString();
  return apiGet(`/cars${qs ? `?${qs}` : ''}`);
}

export function fetchCar(id) {
  return apiGet(`/cars/${id}`);
}

export function fetchBrands() {
  return apiGet('/cars/brands');
}
