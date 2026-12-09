// src/players/player.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import type { PlayerRepository } from './player.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createPlayerRouter(players: PlayerRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await players.list());
  });

  router.get('/:id', async (req, res) => {
    const player = await players.findById(IdParam.parse(req.params.id));
    if (!player) {
      res.status(404).json({ error: 'Jugador no encontrado' });
      return;
    }
    res.json(player);
  });

  return router;
}