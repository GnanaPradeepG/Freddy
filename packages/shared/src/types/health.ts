/** Standard health check response from the API. */
export interface HealthResponse {
  status: 'ok' | 'degraded' | 'down';
  name: string;
  version: string;
  timestamp: string;
}
