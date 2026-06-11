const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d\s+()-]{10,20}$/;

export function validateApplicationBody(body) {
  const errors = {};

  const guestName = String(body.guest_name || '').trim();
  const phone = String(body.phone || '').trim();
  const email = String(body.email || '').trim();
  const carId = String(body.car_id || '').trim();
  const comment = body.comment != null ? String(body.comment).trim() : '';

  if (!guestName || guestName.length < 2) {
    errors.guest_name = 'Вкажіть ПІБ (мінімум 2 символи)';
  }

  if (!phone || !PHONE_RE.test(phone)) {
    errors.phone = 'Вкажіть коректний телефон';
  }

  if (!email || !EMAIL_RE.test(email)) {
    errors.email = 'Вкажіть коректний email';
  }

  if (!carId) {
    errors.car_id = 'Не вказано автомобіль';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: { guest_name: guestName, phone, email, car_id: carId, comment },
  };
}

export function validateRegisterBody(body) {
  const errors = {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const fullName = String(body.full_name || '').trim();
  const phone = String(body.phone || '').trim();

  if (!email || !EMAIL_RE.test(email)) {
    errors.email = 'Вкажіть коректний email';
  }
  if (!password || password.length < 6) {
    errors.password = 'Пароль мінімум 6 символів';
  }
  if (!fullName || fullName.length < 2) {
    errors.full_name = 'Вкажіть ПІБ (мінімум 2 символи)';
  }
  if (!phone || !PHONE_RE.test(phone)) {
    errors.phone = 'Вкажіть коректний телефон';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: { email, password, full_name: fullName, phone } };
}

export function validateLoginBody(body) {
  const errors = {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!email || !EMAIL_RE.test(email)) {
    errors.email = 'Вкажіть коректний email';
  }
  if (!password) {
    errors.password = 'Вкажіть пароль';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: { email, password } };
}
