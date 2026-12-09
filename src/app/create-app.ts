// Arma la aplicación Express: conecta las rutas de cada funcionalidad de Rey Azul.
// Recibe sus dependencias (el pool de la base de datos) en lugar de crearlas: así las
// pruebas de integración pueden pasar la base de pruebas.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { createEngineRepository } from '../engines/engine.repository.ts';
import { createEngineRouter } from '../engines/engine.routes.ts';
import { createGameRepository } from '../games/game.repository.ts';
import { createGameRouter } from '../games/game.routes.ts';
import { createMoveRepository } from '../moves/move.repository.ts';
import { createMoveRouter } from '../moves/move.routes.ts';
import { createOpeningRepository } from '../openings/opening.repository.ts';
import { createOpeningRouter } from '../openings/opening.routes.ts';
import { createPlayerRepository } from '../players/player.repository.ts';
import { createPlayerRouter } from '../players/player.routers.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no válidos', issues: error.issues });
    return;
  }
  logger.error('Error no controlado', error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp({ pool }: { pool: Pool }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // Una línea por funcionalidad de Rey Azul (Screaming Architecture).
  app.use('/api/games', createGameRouter(createGameRepository(pool)));
  app.use('/api/moves', createMoveRouter(createMoveRepository(pool)));
  app.use('/api/engines', createEngineRouter(createEngineRepository()));
  app.use('/api/players', createPlayerRouter(createPlayerRepository(pool)));
  app.use('/api/openings', createOpeningRouter(createOpeningRepository(pool)));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // En producción el mismo servidor entrega el frontend ya construido (npm run build).
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}