import { findAllCarImages, findImagesByCarId } from '../repositories/carImagesRepo.js';

export async function getCarImages(carId) {
  return findImagesByCarId(carId);
}

export function attachImagesToCars(cars, allImages) {
  return cars.map((car) => {
    const images = allImages
      .filter((img) => img.car_id === car.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    return { ...car, images };
  });
}

export async function attachImagesToCarsAsync(cars) {
  const allImages = await findAllCarImages();
  return attachImagesToCars(cars, allImages);
}

export function filterPublicCars(cars, { includeSold = false } = {}) {
  if (includeSold) return cars;
  return cars.filter((car) => car.status === 'available');
}

export function applyCarFilters(cars, query) {
  let result = [...cars];

  if (query.brand) {
    const brand = String(query.brand).toLowerCase();
    result = result.filter((c) => c.brand.toLowerCase() === brand);
  }

  if (query.search) {
    const search = String(query.search).toLowerCase();
    result = result.filter(
      (c) =>
        c.brand.toLowerCase().includes(search) ||
        c.model.toLowerCase().includes(search)
    );
  }

  if (query.price_min) {
    result = result.filter((c) => c.price >= Number(query.price_min));
  }
  if (query.price_max) {
    result = result.filter((c) => c.price <= Number(query.price_max));
  }
  if (query.year_min) {
    result = result.filter((c) => c.year >= Number(query.year_min));
  }
  if (query.year_max) {
    result = result.filter((c) => c.year <= Number(query.year_max));
  }

  return result;
}
