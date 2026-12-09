// Rutas HTTP de la funcionalidad "openings".
import { Router } from 'express';
import type { OpeningRepository } from './opening.repository.ts';

export function createOpeningRouter(openings: OpeningRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await openings.list());
  });

  return router;
}
