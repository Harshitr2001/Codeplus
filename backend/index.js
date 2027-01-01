import cron from 'node-cron';
import { createApp } from './src/app.js';
import { config } from './src/config.js';
import { connectDatabase, disconnectDatabase } from './src/database.js';
import { recordSnapshot } from './src/services/stats.js';

await connectDatabase();
await recordSnapshot();

const snapshotJob = cron.schedule('0 * * * *', () =>
  recordSnapshot().catch(error => console.error('Stats snapshot failed', error))
);

const server = createApp().listen(config.port, error => {
  if (error) throw error;
  console.log(`Codeplus API listening on port ${config.port} (${config.env})`);
  console.log(
    `Payments: ${config.payments.mode}, uploads: ${config.storage.mode}, email: ${config.mail.mode}`
  );
});

const shutdown = async () => {
  snapshotJob.stop();
  await new Promise(resolve => {
    server.close(resolve);
    server.closeIdleConnections();
  });
  await disconnectDatabase();
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
