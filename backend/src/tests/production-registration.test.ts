import { beforeAll, expect, it, vi } from 'vitest';
import request from 'supertest';
process.env.NODE_ENV='production';
process.env.MONGODB_URI='mongodb://127.0.0.1:27017/test';
process.env.REDIS_URL='redis://127.0.0.1:6379';
process.env.FRONTEND_ORIGIN='https://example.test';
let app: typeof import('../app.js').app;
beforeAll(async () => { vi.resetModules(); app = (await import('../app.js')).app; });
it('rejects production registration before validation or database access', async () => {
  const res=await request(app).post('/api/auth/register').set('Origin','https://example.test').send({});
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('REGISTRATION_DISABLED');
  expect(res.headers['set-cookie']).toBeUndefined();
});
