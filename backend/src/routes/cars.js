import { Router } from 'express';
import { findAllCars, findCarById } from '../repositories/carsRepo.js';
import { findAllCarImages } from '../repositories/carImagesRepo.js';
import {
  attachImagesToCars,
  applyCarFilters,
  filterPublicCars,
  getCarImages,
} from '../utils/carHelpers.js';

const router = Router();
const PAGE_SIZE = 12;

router.get('/', async (req, res, next) => {
  try {
    const [cars, images] = await Promise.all([findAllCars(), findAllCarImages()]);

    const includeSold = req.query.include_sold === 'true';
    let filtered = filterPublicCars(cars, { includeSold });
    filtered = applyCarFilters(filtered, req.query);
    filtered = attachImagesToCars(filtered, images);

    const page = Math.max(1, Number(req.query.page) || 1);
    const total = filtered.length;
    const start = (page - 1) * PAGE_SIZE;
    const items = filtered.slice(start, start + PAGE_SIZE);

    res.json({
      items,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/brands', async (req, res, next) => {
  try {
    const cars = await findAllCars();
    const publicCars = filterPublicCars(cars);
    const brands = [...new Set(publicCars.map((c) => c.brand))].sort();
    res.json(brands);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const car = await findCarById(req.params.id);

    if (!car) {
      return res.status(404).json({ error: 'Автомобіль не знайдено' });
    }

    if (car.status === 'sold' && req.query.public !== 'false') {
      return res.status(404).json({ error: 'Автомобіль недоступний' });
    }

    const images = await getCarImages(car.id);
    res.json({ ...car, images });
  } catch (err) {
    next(err);
  }
});

export default router;
