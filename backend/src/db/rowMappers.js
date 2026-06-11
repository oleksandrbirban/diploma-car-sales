function toIso(value) {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString();
}

export function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    password_hash: row.password_hash,
    full_name: row.full_name,
    phone: row.phone,
    role: row.role,
    telegram_chat_id: row.telegram_chat_id,
    created_at: toIso(row.created_at),
  };
}

export function mapCar(row) {
  if (!row) return null;
  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    year: row.year,
    price: row.price,
    mileage: row.mileage,
    fuel: row.fuel,
    transmission: row.transmission,
    color: row.color,
    engine_volume: row.engine_volume,
    vin: row.vin,
    description: row.description ?? '',
    status: row.status,
    created_at: toIso(row.created_at),
  };
}

export function mapCarImage(row) {
  if (!row) return null;
  return {
    id: row.id,
    car_id: row.car_id,
    path: row.path,
    sort_order: row.sort_order,
  };
}

export function mapApplication(row) {
  if (!row) return null;
  return {
    id: row.id,
    car_id: row.car_id,
    user_id: row.user_id,
    guest_name: row.guest_name,
    phone: row.phone,
    email: row.email,
    comment: row.comment,
    status: row.status,
    manager_note: row.manager_note,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}
