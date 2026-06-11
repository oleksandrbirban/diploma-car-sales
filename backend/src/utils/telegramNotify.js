import { findManagersWithTelegram, findUserById } from '../repositories/usersRepo.js';

const BOT_NOTIFY_URL = process.env.BOT_NOTIFY_URL || 'http://127.0.0.1:8000/notify';

const STATUS_LABELS = {
  new: 'Нова',
  in_progress: 'В обробці',
  completed: 'Завершена',
  rejected: 'Відхилена',
};

export async function getManagerChatIds() {
  const fromEnv = (process.env.MANAGER_TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  const fromDb = await findManagersWithTelegram();
  return [...new Set([...fromEnv, ...fromDb])];
}

export async function getClientChatId(userId) {
  if (!userId) return null;
  const user = await findUserById(userId);
  return user?.telegram_chat_id ? String(user.telegram_chat_id) : null;
}

async function sendTelegram(chatIds, text) {
  const ids = [...new Set(chatIds.filter(Boolean))];
  if (ids.length === 0) return;

  try {
    const res = await fetch(BOT_NOTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_ids: ids, text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error('[telegram] notify failed:', res.status, body);
    }
  } catch (err) {
    console.error('[telegram] notify error:', err.message);
  }
}

export async function notifyNewApplication(application, car) {
  const carTitle = car ? `${car.brand} ${car.model}` : '—';
  const time = new Date(application.created_at).toLocaleString('uk-UA');

  const text =
    `🆕 Нова заявка ${application.id}\n` +
    `Авто: ${carTitle}\n` +
    `Клієнт: ${application.guest_name}\n` +
    `Тел: ${application.phone}\n` +
    `Email: ${application.email}\n` +
    `Час: ${time}`;

  const managerIds = await getManagerChatIds();
  await sendTelegram(managerIds, text);
}

export async function notifyStatusChange(application, car, oldStatus) {
  const carTitle = car ? `${car.brand} ${car.model}` : '—';
  const label = STATUS_LABELS[application.status] || application.status;
  const oldLabel = STATUS_LABELS[oldStatus] || oldStatus;

  const text =
    `📋 Заявка ${application.id}\n` +
    `Авто: ${carTitle}\n` +
    `Статус: ${oldLabel} → ${label}`;

  const clientChatId = await getClientChatId(application.user_id);
  if (clientChatId) {
    await sendTelegram([clientChatId], text);
  }
}
