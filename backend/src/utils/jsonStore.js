import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');

export function dataPath(filename) {
  return path.join(DATA_DIR, filename);
}

export async function readJson(filename, fallback = []) {
  const filePath = dataPath(filename);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeJson(filename, fallback);
      return fallback;
    }
    throw err;
  }
}

export async function writeJson(filename, data) {
  const filePath = dataPath(filename);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
