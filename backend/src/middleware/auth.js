import { verifyToken } from '../utils/authHelpers.js';
import { findUserById } from '../repositories/usersRepo.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ error: 'Потрібен вхід' });
    }

    const payload = verifyToken(token);
    const user = await findUserById(payload.userId);

    if (!user) {
      return res.status(401).json({ error: 'Користувача не знайдено' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Сесія недійсна' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Немає доступу' });
    }
    next();
  };
}

export async function optionalAuth(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return next();

    const payload = verifyToken(token);
    const user = await findUserById(payload.userId);
    if (user) req.user = user;
  } catch {}
  next();
}
