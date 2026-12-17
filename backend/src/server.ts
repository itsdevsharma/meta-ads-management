import { app } from './app.js';
import { env } from './config/env.js';
import { connectDependencies, disconnectDependencies } from './config/connections.js';
import { logger } from './utils/logger.js';
import { startAnalyticsWorker, stopAnalyticsWorker } from './services/analytics-sync.js';
async function main() { await connectDependencies(); startAnalyticsWorker(); const server = app.listen(env.PORT,() => logger.info({ port:env.PORT },'Server listening')); let stopping = false; const shutdown = () => { if (stopping) return; stopping = true; const timer = setTimeout(() => process.exit(1),10000); timer.unref(); server.close(async () => { await stopAnalyticsWorker(); await disconnectDependencies(); process.exit(0); }); }; process.on('SIGTERM',shutdown); process.on('SIGINT',shutdown); }
main().catch(async err => { logger.fatal({ err },'Startup failed'); await disconnectDependencies(); process.exit(1); });
