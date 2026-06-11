import { getPool } from '../db/pool.js';
import { mapApplication } from '../db/rowMappers.js';

export async function findAllApplications() {
  const [rows] = await getPool().query('SELECT * FROM applications ORDER BY created_at DESC');
  return rows.map(mapApplication);
}

export async function findApplicationsByUserId(userId) {
  const [rows] = await getPool().query(
    'SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
  return rows.map(mapApplication);
}

export async function findApplicationById(id) {
  const [rows] = await getPool().query('SELECT * FROM applications WHERE id = ?', [id]);
  return mapApplication(rows[0]);
}

export async function createApplication(app) {
  await getPool().query(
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
  return app;
}

export async function updateApplicationStatus(id, status) {
  const now = new Date();
  await getPool().query('UPDATE applications SET status = ?, updated_at = ? WHERE id = ?', [
    status,
    now,
    id,
  ]);
  return findApplicationById(id);
}

export async function nextApplicationId() {
  const [rows] = await getPool().query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(id, 5) AS UNSIGNED)), 0) + 1 AS n
     FROM applications WHERE id REGEXP '^APP-[0-9]+$'`
  );
  return `APP-${String(rows[0].n).padStart(5, '0')}`;
}

export async function countNewApplicationsToday() {
  const today = new Date().toISOString().slice(0, 10);
  const [rows] = await getPool().query(
    `SELECT COUNT(*) AS cnt FROM applications
     WHERE status = 'new' AND DATE(created_at) = ?`,
    [today]
  );
  return rows[0].cnt;
}

export async function countApplicationsByStatus(status) {
  const [rows] = await getPool().query(
    'SELECT COUNT(*) AS cnt FROM applications WHERE status = ?',
    [status]
  );
  return rows[0].cnt;
}
