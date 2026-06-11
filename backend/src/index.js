import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import carsRouter from './routes/cars.js';
import applicationsRouter from './routes/applications.js';
import authRouter from './routes/auth.js';
import managerRouter from './routes/manager.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
const app = express();
const PORT = process.env.PORT || 3001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'auto-sales-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/cars', carsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/manager', managerRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
});

app.listen(PORT, () => {
  console.log(`API: http://localhost:${PORT}`);
});
