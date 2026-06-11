import { getPool } from '../db/pool.js';
import { mapUser } from '../db/rowMappers.js';

export async function findAllUsers() {
  const [rows] = await getPool().query('SELECT * FROM users ORDER BY created_at');
  return rows.map(mapUser);
}

export async function findUserById(id) {
  const [rows] = await getPool().query('SELECT * FROM users WHERE id = ?', [id]);
  return mapUser(rows[0]);
}

export async function findUserByEmail(email) {
  const [rows] = await getPool().query('SELECT * FROM users WHERE email = ?', [email]);
  return mapUser(rows[0]);
}

export async function createUser(user) {
  await getPool().query(
    `INSERT INTO users (id, email, password_hash, full_name, phone, role, telegram_chat_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      user.email,
      user.password_hash,
      user.full_name,
      user.phone,
      user.role,
      user.telegram_chat_id,
      new Date(user.created_at),
    ]
  );
  return user;
}

export async function nextUserId() {
  const [rows] = await getPool().query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(id, 6) AS UNSIGNED)), 0) + 1 AS n
     FROM users WHERE id REGEXP '^user-[0-9]+$'`
  );
  return `user-${rows[0].n}`;
}

export async function findManagersWithTelegram() {
  const [rows] = await getPool().query(
    `SELECT telegram_chat_id FROM users
     WHERE role IN ('manager', 'admin') AND telegram_chat_id IS NOT NULL`
  );
  return rows.map((r) => String(r.telegram_chat_id));
}

export async function clearTelegramExcept(userId, chatId) {
  await getPool().query(
    `UPDATE users SET telegram_chat_id = NULL
     WHERE telegram_chat_id = ? AND id <> ?`,
    [String(chatId), userId]
  );
}

export async function setUserTelegramChatId(userId, chatId) {
  await getPool().query('UPDATE users SET telegram_chat_id = ? WHERE id = ?', [
    chatId ? String(chatId) : null,
    userId,
  ]);
}

export async function clearTelegramByChatId(chatId) {
  const [result] = await getPool().query(
    'UPDATE users SET telegram_chat_id = NULL WHERE telegram_chat_id = ?',
    [String(chatId)]
  );
  return result.affectedRows > 0;
}

export async function findUserByTelegramChatId(chatId) {
  const [rows] = await getPool().query('SELECT * FROM users WHERE telegram_chat_id = ?', [
    String(chatId),
  ]);
  return mapUser(rows[0]);
}
