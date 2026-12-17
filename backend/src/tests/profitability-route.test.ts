import { beforeAll, expect, it } from 'vitest';
import request from 'supertest';
process.env.NODE_ENV='test'; process.env.MONGODB_URI='mongodb://127.0.0.1:27017/test'; process.env.REDIS_URL='redis://127.0.0.1:6379'; process.env.FRONTEND_ORIGIN='http://localhost:5173';
let app: typeof import('../app.js').app;
beforeAll(async () => { app = (await import('../app.js')).app; });
it('requires authentication for the profitability calculation', async () => {
  const response = await request(app).post('/api/v1/workspaces/012345678901234567890123/business-intelligence/profitability/calculate').set('Origin','http://localhost:5173').send({});
  expect(response.status).toBe(401);
});
