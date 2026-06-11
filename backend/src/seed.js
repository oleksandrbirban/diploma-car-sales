import { closePool } from './db/pool.js';
import { runSeed } from './seed/runSeed.js';

try {
  const stats = await runSeed();
  console.log(
    `Seed OK: ${stats.cars} cars (${stats.available} available, ${stats.sold} sold)`
  );
  console.log(
    `Applications: ${stats.applications} (${stats.clientApps} client, ${stats.guestApps} guests)`
  );
  console.log('Test users: client@test.com / manager@test.com — password: password123');
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await closePool();
}
