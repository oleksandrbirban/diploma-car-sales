export function validateCarBody(body, { partial = false } = {}) {
  const errors = {};
  const fields = {};

  const required = partial
    ? []
    : ['brand', 'model', 'year', 'price', 'mileage', 'fuel', 'transmission', 'color'];

  for (const key of required) {
    if (!String(body[key] ?? '').trim()) {
      errors[key] = 'Обов\'язкове поле';
    }
  }

  if (body.brand != null) fields.brand = String(body.brand).trim();
  if (body.model != null) fields.model = String(body.model).trim();
  if (body.year != null) {
    const year = Number(body.year);
    if (!year || year < 1990 || year > 2030) errors.year = 'Некоректний рік';
    else fields.year = year;
  }
  if (body.price != null) {
    const price = Number(body.price);
    if (!price || price <= 0) errors.price = 'Некоректна ціна';
    else fields.price = price;
  }
  if (body.mileage != null) {
    const mileage = Number(body.mileage);
    if (mileage < 0) errors.mileage = 'Некоректний пробіг';
    else fields.mileage = mileage;
  }
  if (body.fuel != null) fields.fuel = String(body.fuel).trim();
  if (body.transmission != null) fields.transmission = String(body.transmission).trim();
  if (body.color != null) fields.color = String(body.color).trim();
  if (body.description != null) fields.description = String(body.description).trim();
  if (body.engine_volume != null) fields.engine_volume = String(body.engine_volume).trim();
  if (body.vin != null) fields.vin = String(body.vin).trim() || null;
  if (body.status != null) {
    if (!['available', 'sold'].includes(body.status)) {
      errors.status = 'Статус: available або sold';
    } else {
      fields.status = body.status;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: fields };
}
