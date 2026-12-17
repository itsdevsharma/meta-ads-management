import { beforeAll, expect, it } from 'vitest';
import request from 'supertest';
process.env.NODE_ENV='test';
process.env.MONGODB_URI='mongodb://127.0.0.1:27017/test';
process.env.REDIS_URL='redis://127.0.0.1:6379';
process.env.FRONTEND_ORIGIN='http://localhost:5173';
let app: typeof import('../app.js').app;
beforeAll(async()=>{app=(await import('../app.js')).app;});
it('requires a session before exposing account shadow evidence',async()=>{
 const r=await request(app).get('/api/v1/workspaces/012345678901234567890123/accounts/012345678901234567890124/shadow');
 expect(r.status).toBe(401);
 expect(r.body.data).toBeUndefined();
});
