import { Router } from 'express';
import fs from 'fs/promises';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  attachImagesToCars,
  getCarImages,
} from '../utils/carHelpers.js';
import { validateCarBody } from '../utils/carValidation.js';
import {
  createCar,
  deleteCar,
  findAllCars,
  findCarById,
  nextCarId,
  updateCar,
} from '../repositories/carsRepo.js';
import {
  addCarImages,
  findAllCarImages,
  findImagesByCarId,
  replaceCarImages,
} from '../repositories/carImagesRepo.js';
import {
  countApplicationsByStatus,
  countNewApplicationsToday,
  findAllApplications,
  findApplicationById,
  updateApplicationStatus,
} from '../repositories/applicationsRepo.js';
import { notifyStatusChange } from '../utils/telegramNotify.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
});

const router = Router();
router.use(requireAuth, requireRole('manager', 'admin'));

const APP_STATUS_LABELS = {
  new: 'Нова',
  in_progress: 'В обробці',
  completed: 'Завершена',
  rejected: 'Відхилена',
};

router.get('/dashboard', async (req, res, next) => {
  try {
    const cars = await findAllCars();
    const [newToday, inProgress] = await Promise.all([
      countNewApplicationsToday(),
      countApplicationsByStatus('in_progress'),
    ]);

    res.json({
      cars_available: cars.filter((c) => c.status === 'available').length,
      applications_new_today: newToday,
      applications_in_progress: inProgress,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/cars', async (req, res, next) => {
  try {
    const [cars, images] = await Promise.all([findAllCars(), findAllCarImages()]);
    const items = attachImagesToCars(cars, images);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get('/cars/:id', async (req, res, next) => {
  try {
    const car = await findCarById(req.params.id);
    if (!car) return res.status(404).json({ error: 'Не знайдено' });
    const images = await getCarImages(car.id);
    res.json({ ...car, images });
  } catch (err) {
    next(err);
  }
});

router.post('/cars', async (req, res, next) => {
  try {
    const validation = validateCarBody(req.body);
    if (!validation.ok) {
      return res.status(400).json({ errors: validation.errors });
    }

    const car = {
      id: await nextCarId(),
      ...validation.data,
      status: validation.data.status || 'available',
      vin: validation.data.vin ?? null,
      description: validation.data.description || '',
      engine_volume: validation.data.engine_volume || null,
      created_at: new Date().toISOString(),
    };

    await createCar(car);

    const imageUrls = Array.isArray(req.body.images) ? req.body.images : [];
    if (imageUrls.length > 0) {
      await addCarImages(car.id, imageUrls.slice(0, 5));
    }

    const images = await getCarImages(car.id);
    res.status(201).json({ ...car, images });
  } catch (err) {
    next(err);
  }
});

router.put('/cars/:id', async (req, res, next) => {
  try {
    const validation = validateCarBody(req.body, { partial: true });
    if (!validation.ok) {
      return res.status(400).json({ errors: validation.errors });
    }

    const existing = await findCarById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Не знайдено' });

    const car = await updateCar(req.params.id, validation.data);

    if (Array.isArray(req.body.images)) {
      await replaceCarImages(req.params.id, req.body.images.slice(0, 5));
    }

    const images = await getCarImages(req.params.id);
    res.json({ ...car, images });
  } catch (err) {
    next(err);
  }
});

router.patch('/cars/:id/status', async (req, res, next) => {
  try {
    const validation = validateCarBody({ status: req.body.status }, { partial: true });
    if (!validation.ok) {
      return res.status(400).json({ errors: validation.errors });
    }
    if (!validation.data.status) {
      return res.status(400).json({ error: 'Вкажіть статус' });
    }

    const existing = await findCarById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Не знайдено' });

    const car = await updateCar(req.params.id, { status: validation.data.status });
    const images = await getCarImages(car.id);
    res.json({ ...car, images });
  } catch (err) {
    next(err);
  }
});

router.delete('/cars/:id', async (req, res, next) => {
  try {
    const carId = req.params.id;
    const car = await findCarById(carId);
    if (!car) return res.status(404).json({ error: 'Не знайдено' });

    const carImages = await findImagesByCarId(carId);
    await deleteUploadedFiles(carImages.map((img) => img.path));

    await deleteCar(carId);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/cars/:id/sold', async (req, res, next) => {
  try {
    const existing = await findCarById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Не знайдено' });

    const car = await updateCar(req.params.id, { status: 'sold' });
    const images = await getCarImages(car.id);
    res.json({ ...car, images });
  } catch (err) {
    next(err);
  }
});

router.post('/upload', upload.array('photos', 5), (req, res) => {
  const paths = (req.files || []).map((f) => `/uploads/${f.filename}`);
  res.json({ paths });
});

router.get('/applications', async (req, res, next) => {
  try {
    const [applications, cars] = await Promise.all([
      findAllApplications(),
      findAllCars(),
    ]);

    let items = applications;
    if (req.query.status) {
      items = items.filter((a) => a.status === req.query.status);
    }

    items = items.map((app) => {
      const car = cars.find((c) => c.id === app.car_id);
      return {
        ...app,
        car_title: car ? `${car.brand} ${car.model}` : '—',
        status_label: APP_STATUS_LABELS[app.status] || app.status,
      };
    });

    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.patch('/applications/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['new', 'in_progress', 'completed', 'rejected'];

    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ error: 'Некоректний статус' });
    }

    const existing = await findApplicationById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Не знайдено' });

    const oldStatus = existing.status;
    const application = await updateApplicationStatus(req.params.id, status);
    const car = await findCarById(application.car_id);

    if (oldStatus !== status) {
      notifyStatusChange(application, car, oldStatus).catch(() => {});
    }

    res.json({
      ...application,
      car_title: car ? `${car.brand} ${car.model}` : '—',
      status_label: APP_STATUS_LABELS[application.status],
    });
  } catch (err) {
    next(err);
  }
});

async function deleteUploadedFiles(urls) {
  for (const url of urls) {
    if (!url || !url.startsWith('/uploads/')) continue;
    const filePath = path.join(uploadsDir, path.basename(url));
    try {
      await fs.unlink(filePath);
    } catch {
      /* file may already be missing */
    }
  }
}

export default router;
