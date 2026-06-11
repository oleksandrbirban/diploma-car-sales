import { getPool } from '../db/pool.js';
import { mapCarImage } from '../db/rowMappers.js';

export async function findAllCarImages() {
  const [rows] = await getPool().query(
    'SELECT * FROM car_images ORDER BY car_id, sort_order'
  );
  return rows.map(mapCarImage);
}

export async function findImagesByCarId(carId) {
  const [rows] = await getPool().query(
    'SELECT * FROM car_images WHERE car_id = ? ORDER BY sort_order',
    [carId]
  );
  return rows.map(mapCarImage);
}

export async function nextImageId() {
  const [rows] = await getPool().query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(id, 5) AS UNSIGNED)), 0) + 1 AS n
     FROM car_images WHERE id REGEXP '^img-[0-9]+$'`
  );
  return `img-${rows[0].n}`;
}

export async function addCarImages(carId, urls) {
  const pool = getPool();
  let nextNum = null;

  for (let i = 0; i < urls.length; i++) {
    if (nextNum == null) {
      const id = await nextImageId();
      nextNum = Number(id.replace('img-', ''));
    } else {
      nextNum += 1;
    }
    const imageId = `img-${nextNum}`;
    await pool.query(
      'INSERT INTO car_images (id, car_id, path, sort_order) VALUES (?, ?, ?, ?)',
      [imageId, carId, urls[i], i]
    );
  }
}

export async function replaceCarImages(carId, urls) {
  await getPool().query('DELETE FROM car_images WHERE car_id = ?', [carId]);
  if (urls.length > 0) {
    await addCarImages(carId, urls);
  }
}
