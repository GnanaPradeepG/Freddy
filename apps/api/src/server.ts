import { createDomainEvent, SystemEventTypes } from '@jarvis/events';
import cors from '@fastify/cors';
import Fastify from 'fastify';

import { APP_NAME, DEFAULT_API_PORT } from '@jarvis/shared';

import { healthRoutes } from './routes/health.js';

const port = Number(process.env.PORT ?? DEFAULT_API_PORT);
const host = process.env.HOST ?? '0.0.0.0';

const app = Fastify({
  logger: true,
});

await app.register(cors, {
  origin: true,
});

await app.register(healthRoutes);

const startupEvent = createDomainEvent({
  type: SystemEventTypes.Startup,
  payload: { name: APP_NAME },
  source: '@jarvis/api',
  userId: 'system',
});

app.log.info({ event: startupEvent }, 'Jarvis OS API starting');

await app.listen({ port, host });
app.log.info(`API listening on http://${host}:${port}`);
