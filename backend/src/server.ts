import { createApp } from './app.js';
import { env } from './config/env.js';
import { PrismaRepository } from './modules/store/prismaRepository.js';
import { logger } from './utils/logger.js';
import { disconnectPrisma } from './utils/prisma.js';

const repo = new PrismaRepository();
const app = createApp(repo);

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, `${env.APP_NAME} listening`);
});

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down server');
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
