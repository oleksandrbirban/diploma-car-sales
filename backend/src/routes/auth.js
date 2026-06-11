import { Router } from 'express';
import bcrypt from 'bcrypt';
import {
  clearAuthCookie,
  publicUser,
  setAuthCookie,
  signToken,
} from '../utils/authHelpers.js';
import { validateLoginBody, validateRegisterBody } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';
import {
  createUser,
  findUserByEmail,
  nextUserId,
} from '../repositories/usersRepo.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const validation = validateRegisterBody(req.body);
    if (!validation.ok) {
      return res.status(400).json({ errors: validation.errors });
    }

    const { email, password, full_name, phone } = validation.data;
    const existing = await findUserByEmail(email);

    if (existing) {
      return res.status(400).json({ errors: { email: 'Email вже зайнятий' } });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = {
      id: await nextUserId(),
      email,
      password_hash,
      full_name,
      phone,
      role: 'client',
      telegram_chat_id: null,
      created_at: new Date().toISOString(),
    };

    await createUser(user);

    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const validation = validateLoginBody(req.body);
    if (!validation.ok) {
      return res.status(400).json({ errors: validation.errors });
    }

    const { email, password } = validation.data;
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Невірний email або пароль' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Невірний email або пароль' });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
