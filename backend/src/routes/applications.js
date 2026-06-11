import { Router } from 'express';
import {
  createApplication,
  findApplicationsByUserId,
  nextApplicationId,
} from '../repositories/applicationsRepo.js';
import { findAllCars, findCarById } from '../repositories/carsRepo.js';
import { validateApplicationBody } from '../utils/validation.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { notifyNewApplication } from '../utils/telegramNotify.js';

const router = Router();

const STATUS_LABELS = {
  new: 'Нова',
  in_progress: 'В обробці',
  completed: 'Завершена',
  rejected: 'Відхилена',
};

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const [applications, cars] = await Promise.all([
      findApplicationsByUserId(req.user.id),
      findAllCars(),
    ]);

    const mine = applications.map((app) => {
      const car = cars.find((c) => c.id === app.car_id);
      return {
        id: app.id,
        car_id: app.car_id,
        car_title: car ? `${car.brand} ${car.model}` : '—',
        status: app.status,
        status_label: STATUS_LABELS[app.status] || app.status,
        created_at: app.created_at,
        updated_at: app.updated_at,
      };
    });

    res.json(mine);
  } catch (err) {
    next(err);
  }
});

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    let guest_name, phone, email, car_id, comment;

    if (req.user) {
      car_id = String(req.body.car_id || '').trim();
      comment = req.body.comment != null ? String(req.body.comment).trim() : '';
      guest_name = req.user.full_name;
      phone = req.user.phone;
      email = req.user.email;
      if (!car_id) {
        return res.status(400).json({ errors: { car_id: 'Не вказано автомобіль' } });
      }
    } else {
      const validation = validateApplicationBody(req.body);
      if (!validation.ok) {
        return res.status(400).json({ errors: validation.errors });
      }
      ({ guest_name, phone, email, car_id, comment } = validation.data);
    }

    const car = await findCarById(car_id);

    if (!car) {
      return res.status(404).json({ error: 'Автомобіль не знайдено' });
    }

    if (car.status !== 'available') {
      return res.status(400).json({ error: 'Це авто недоступне для заявки' });
    }

    const now = new Date().toISOString();

    const application = {
      id: await nextApplicationId(),
      car_id,
      user_id: req.user?.id || null,
      guest_name,
      phone,
      email,
      comment: comment || null,
      status: 'new',
      manager_note: null,
      created_at: now,
      updated_at: now,
    };

    await createApplication(application);

    notifyNewApplication(application, car).catch(() => {});

    res.status(201).json({
      message: 'Заявку прийнято',
      application: {
        id: application.id,
        car_id: application.car_id,
        car_title: `${car.brand} ${car.model}`,
        status: application.status,
        created_at: application.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
