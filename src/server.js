import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, closeDatabase } from './config/database.js';

let server;
async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await closeDatabase();
  process.exit(0);
}
async function main() {
  try {
    await connectDatabase();
    server = app.listen(env.port, () => {
      console.log(`${env.appName} listening on port ${env.port}`);
    });
    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start API:', error);
    await closeDatabase();
    process.exit(1);
  }
}
main();
