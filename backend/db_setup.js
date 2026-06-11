import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import dotenv from 'dotenv';
import { dbConfig } from './src/db/config.js';
import { closePool } from './src/db/pool.js';
import {
  checkDatabaseStatus,
  createDatabase,
  dropDatabase,
  formatStatusReport,
  initSchema,
} from './src/db/migrate.js';
import { runSeed } from './src/seed/runSeed.js';

dotenv.config();

const MENU = `
=== Налаштування БД (${dbConfig.database}) ===
1 — Перевірити стан бази даних
2 — Ініціалізувати базу даних (+ seed)
3 — Видалити базу даних
0 — Вихід
`;

async function checkStatus() {
  const status = await checkDatabaseStatus();
  console.log('\n' + formatStatusReport(status) + '\n');
}

async function initializeDatabase() {
  console.log('\nСтворення бази даних...');
  await createDatabase();
  console.log('Створення таблиць...');
  await initSchema();
  console.log('Заповнення тестовими даними (seed)...');
  const stats = await runSeed();
  console.log(
    `Готово: ${stats.cars} авто, ${stats.applications} заявок, 2 користувачі (client@test.com, manager@test.com / password123)\n`
  );
}

async function deleteDatabase() {
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question(
    `Ви впевнені? База "${dbConfig.database}" буде повністю видалена (yes/no): `
  );
  rl.close();

  if (answer.trim().toLowerCase() !== 'yes') {
    console.log('Скасовано.\n');
    return;
  }

  await closePool();
  await dropDatabase();
  console.log(`Базу даних "${dbConfig.database}" видалено.\n`);
}

async function handleChoice(choice) {
  switch (choice.trim()) {
    case '1':
      await checkStatus();
      break;
    case '2':
      await initializeDatabase();
      break;
    case '3':
      await deleteDatabase();
      break;
    case '0':
      return false;
    default:
      console.log('Невідомий пункт меню.\n');
  }
  return true;
}

async function main() {
  const rl = readline.createInterface({ input, output });

  let running = true;
  while (running) {
    console.log(MENU);
    const choice = await rl.question('Оберіть пункт: ');
    running = await handleChoice(choice);
  }

  rl.close();
  await closePool();
  console.log('До побачення.');
}

main().catch((err) => {
  console.error('Помилка:', err.message);
  process.exitCode = 1;
});
