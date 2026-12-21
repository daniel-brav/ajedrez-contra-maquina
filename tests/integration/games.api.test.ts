// Prueba de integración: API /api/games contra PostgreSQL REAL (TEST_DATABASE_URL).
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI las variables llegan desde el workflow.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

let playerId: number;

beforeEach(async () => {
    await pool.query(
        'TRUNCATE TABLE game_openings, moves, games, openings, players RESTART IDENTITY CASCADE',
    );

    const { rows } = await pool.query<{ id: string }>(
        `INSERT INTO players (username, display_name, elo, is_guest)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
        [`player_${Date.now()}_${Math.floor(Math.random() * 1000)}`, 'Jugador Prueba', 1400, true],
    );
    playerId = Number(rows[0]!.id);
});

afterAll(async () => {
    await pool.end();
});

describe('API /api/games', () => {
    it('importa 1.000 filas CSV, reporta errores línea por línea y exporta CSV (H5.3)', async () => {
        const lines = ['playerId,playerColor,aiDifficulty,timeControl'];
        for (let i = 1; i <= 1000; i++) {
            lines.push(`${playerId},${i % 2 === 0 ? 'white' : 'black'},${(i % 8) + 1},10+${i % 5}`);
        }
        // Línea 1002 con color inválido
        lines.push(`${playerId},red,3,10+0`);
        // Línea 1003 con dificultad inválida
        lines.push(`${playerId},white,12,10+0`);

        const importRes = await request(app)
            .post('/api/games/import')
            .set('Content-Type', 'text/csv')
            .send(lines.join('\n'));

        expect(importRes.status).toBe(201);
        expect(importRes.body.imported).toBe(1000);
        expect(importRes.body.totalErrors).toBe(2);
        expect(importRes.body.errors[0].line).toBe(1002);
        expect(importRes.body.errors[1].line).toBe(1003);

        const { rows } = await pool.query<{ total: string }>('SELECT COUNT(*) AS total FROM games');
        expect(Number(rows[0]!.total)).toBe(1000);

        const exportRes = await request(app).get('/api/games/export.csv');
        expect(exportRes.status).toBe(200);
        expect(exportRes.headers['content-type']).toContain('text/csv');
        expect(exportRes.text).toContain('playerId,playerColor,aiDifficulty,timeControl');
    });
    it('crea una partida (POST) y la lista (GET)', async () => {
        const created = await request(app).post('/api/games').send({
            playerId,
            playerColor: 'white',
            aiDifficulty: 4,
            timeControl: '10+0',
        });

        expect(created.status).toBe(201);
        expect(created.body).toMatchObject({
            playerId,
            playerColor: 'white',
            aiDifficulty: 4,
            timeControl: '10+0',
            status: 'in_progress',
            result: '*',
        });

        const list = await request(app).get('/api/games');
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
        expect(list.body[0].id).toBe(created.body.id);
    });

    it('obtiene una partida por ID (GET /:id) y responde 404 si no existe', async () => {
        const created = await request(app).post('/api/games').send({
            playerId,
            playerColor: 'black',
            aiDifficulty: 5,
            timeControl: '5+3',
        });

        const okRes = await request(app).get(`/api/games/${created.body.id}`);
        expect(okRes.status).toBe(200);
        expect(okRes.body.timeControl).toBe('5+3');

        const notFoundRes = await request(app).get('/api/games/999999');
        expect(notFoundRes.status).toBe(404);
    });

    it('rechaza datos inválidos con 400', async () => {
        const res = await request(app).post('/api/games').send({
            playerId,
            playerColor: 'green',
            aiDifficulty: 99,
            timeControl: '',
        });
        expect(res.status).toBe(400);
    });

    it('actualiza una partida existente (PATCH /:id)', async () => {
        const created = await request(app).post('/api/games').send({
            playerId,
            playerColor: 'white',
            aiDifficulty: 3,
            timeControl: '10+0',
        });

        const updated = await request(app).patch(`/api/games/${created.body.id}`).send({
            status: 'checkmate',
            result: '1-0',
            pgn: '1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#',
        });

        expect(updated.status).toBe(200);
        expect(updated.body).toMatchObject({
            id: created.body.id,
            status: 'checkmate',
            result: '1-0',
        });
    });

    it('elimina una partida (DELETE /:id) y luego responde 404', async () => {
        const created = await request(app).post('/api/games').send({
            playerId,
            playerColor: 'white',
            aiDifficulty: 2,
            timeControl: '3+2',
        });

        const delRes = await request(app).delete(`/api/games/${created.body.id}`);
        expect(delRes.status).toBe(200);

        const afterGet = await request(app).get(`/api/games/${created.body.id}`);
        expect(afterGet.status).toBe(404);
    });

    it('protege contra inyección SQL guardando el texto literalmente', async () => {
        const maliciousTime = "10+0'); DROP TABLE games; --";
        const res = await request(app).post('/api/games').send({
            playerId,
            playerColor: 'white',
            aiDifficulty: 3,
            timeControl: maliciousTime,
        });

        expect(res.status).toBe(201);
        expect(res.body.timeControl).toBe(maliciousTime);
        expect((await request(app).get('/api/games')).body).toHaveLength(1);
    });

    it('devuelve un respaldo JSON de las partidas (GET /api/games/backup)', async () => {
        await request(app).post('/api/games').send({
            playerId,
            playerColor: 'white',
            aiDifficulty: 7,
            timeControl: '15+10',
        });

        const backup = await request(app).get('/api/games/backup');
        expect(backup.status).toBe(200);
        expect(backup.body.total).toBe(1);
        expect(backup.body.games[0].aiDifficulty).toBe(7);
    });
});