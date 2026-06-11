import bcrypt from 'bcrypt';
import { getPool } from '../db/pool.js';
import { createUser } from '../repositories/usersRepo.js';
import { createCar } from '../repositories/carsRepo.js';
import { seedCars, seedCarImages, seedApplications } from './seedData.js';

export async function runSeed() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const users = [
    {
      id: 'user-1',
      email: 'client@test.com',
      password_hash: passwordHash,
      full_name: 'Олена Коваленко',
      phone: '+380501111111',
      role: 'client',
      telegram_chat_id: null,
      created_at: '2025-01-01T10:00:00.000Z',
    },
    {
      id: 'user-2',
      email: 'manager@test.com',
      password_hash: passwordHash,
      full_name: 'Менеджер Авто',
      phone: '+380502222222',
      role: 'manager',
      telegram_chat_id: null,
      created_at: '2025-01-01T10:00:00.000Z',
    },
  ];

  const pool = getPool();
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  await pool.query('TRUNCATE TABLE applications');
  await pool.query('TRUNCATE TABLE car_images');
  await pool.query('TRUNCATE TABLE cars');
  await pool.query('TRUNCATE TABLE users');
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');

  for (const user of users) {
    await createUser(user);
  }

  for (const car of seedCars) {
    await createCar(car);
  }

  for (const img of seedCarImages) {
    await pool.query(
      'INSERT INTO car_images (id, car_id, path, sort_order) VALUES (?, ?, ?, ?)',
      [img.id, img.car_id, img.path, img.sort_order]
    );
  }

  for (const app of seedApplications) {
    await pool.query(
      `INSERT INTO applications (
        id, car_id, user_id, guest_name, phone, email, comment, status, manager_note, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        app.id,
        app.car_id,
        app.user_id,
        app.guest_name,
        app.phone,
        app.email,
        app.comment,
        app.status,
        app.manager_note,
        new Date(app.created_at),
        new Date(app.updated_at),
      ]
    );
  }

  const available = seedCars.filter((c) => c.status === 'available').length;
  const sold = seedCars.filter((c) => c.status === 'sold').length;
  const clientApps = seedApplications.filter((a) => a.user_id === 'user-1').length;
  const guestApps = seedApplications.filter((a) => !a.user_id).length;

  return {
    cars: seedCars.length,
    available,
    sold,
    applications: seedApplications.length,
    clientApps,
    guestApps,
  };
}
