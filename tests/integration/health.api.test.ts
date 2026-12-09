// tests/integration/health.api.test.ts
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

afterAll(async () => {
  await pool.end();
});

describe('API Rey Azul · Salud y rutas base', () => {
  it('GET /api/health responde ok contra PostgreSQL real', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /api/engines/levels devuelve los 8 niveles de dificultad de la IA', async () => {
    const res = await request(app).get('/api/engines/levels');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(8);
    expect(res.body[0]).toMatchObject({ level: 1, label: 'Aprendiz' });
  });

  it('responde 404 para rutas inexistentes bajo /api', async () => {
    const res = await request(app).get('/api/ruta-inexistente');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Ruta no encontrada' });
  });
});