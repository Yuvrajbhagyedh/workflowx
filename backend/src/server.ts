import { createApp } from './app';
import { checkDbConnection } from './config/db';
import { env } from './config/env';
import { logger } from './utils/logger';

async function bootstrap() {
  await checkDbConnection();

  const app = createApp();
  app.listen(env.port, () => {
    logger.info(`WorkFlowX API running on port ${env.port} [${env.nodeEnv}]`);
    logger.info(`Swagger docs available at http://localhost:${env.port}/api-docs`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', { error: err.message });
  process.exit(1);
});
