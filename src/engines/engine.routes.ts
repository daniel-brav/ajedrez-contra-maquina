// Rutas HTTP de la funcionalidad "engines".
import { Router } from 'express';
import { EngineLevelSchema } from './engine.model.ts';
import type { EngineRepository } from './engine.repository.ts';

export function createEngineRouter(engines: EngineRepository): Router {
  const router = Router();

  router.get('/levels', (_req, res) => {
    res.json(engines.listProfiles());
  });

  router.get('/levels/:level', (req, res) => {
    const level = EngineLevelSchema.parse(Number(req.params.level));
    const profile = engines.findByLevel(level);
    if (!profile) {
      res.status(404).json({ error: 'Nivel de motor no encontrado' });
      return;
    }
    res.json(profile);
  });

  return router;
}