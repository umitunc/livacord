import { loadEnv } from '@infrastructure/config/env';
import { createContainer } from '@infrastructure/di/container';
import { createApp } from '@presentation/app';

const env = loadEnv();
const container = createContainer(env);
const app = createApp(container);

const server = app.listen(env.PORT, () => {
  container.logger.info({ port: env.PORT, mode: env.NODE_ENV }, 'Livacord backend listening');
});

async function shutdown(signal: string): Promise<void> {
  container.logger.info({ signal }, 'Shutting down gracefully');
  server.close(async () => {
    await container.prisma?.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
