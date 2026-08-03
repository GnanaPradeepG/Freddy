import type { FastifyInstance } from 'fastify';

import { API_VERSION, APP_NAME, type HealthResponse } from '@jarvis/shared';

export function healthRoutes(app: FastifyInstance) {
  app.get<{ Reply: HealthResponse }>(`/api/${API_VERSION}/health`, () => ({
    status: 'ok',
    name: APP_NAME,
    version: API_VERSION,
    timestamp: new Date().toISOString(),
  }));
}
