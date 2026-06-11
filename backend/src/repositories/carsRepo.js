import { getPool } from '../db/pool.js';
import { mapCar } from '../db/rowMappers.js';

export async function findAllCars() {
  const [rows] = await getPool().query('SELECT * FROM cars ORDER BY created_at DESC');
  return rows.map(mapCar);
}

export async function findCarById(id) {
  const [rows] = await getPool().query('SELECT * FROM cars WHERE id = ?', [id]);
  return mapCar(rows[0]);
}

export async function createCar(car) {
  await getPool().query(
    `INSERT INTO cars (
      id, brand, model, year, price, mileage, fuel, transmission, color,
      engine_volume, vin, description, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      car.id,
      car.brand,
      car.model,
      car.year,
      car.price,
      car.mileage,
      car.fuel,
      car.transmission,
      car.color,
      car.engine_volume,
      car.vin,
      car.description,
      car.status,
      new Date(car.created_at),
    ]
  );
  return car;
}

export async function updateCar(id, data) {
  const fields = [];
  const values = [];

  for (const key of [
    'brand',
    'model',
    'year',
    'price',
    'mileage',
    'fuel',
    'transmission',
    'color',
    'engine_volume',
    'vin',
    'description',
    'status',
  ]) {
    if (data[key] !== undefined) {
      fields.push(`\`${key}\` = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) return findCarById(id);

  values.push(id);
  await getPool().query(`UPDATE cars SET ${fields.join(', ')} WHERE id = ?`, values);
  return findCarById(id);
}

export async function deleteCar(id) {
  const [result] = await getPool().query('DELETE FROM cars WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export async function nextCarId() {
  const [rows] = await getPool().query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(id, 5) AS UNSIGNED)), 0) + 1 AS n
     FROM cars WHERE id REGEXP '^car-[0-9]+$'`
  );
  return `car-${rows[0].n}`;
}
