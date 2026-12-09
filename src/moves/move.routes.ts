// src/moves/move.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import type { MoveRepository } from './move.repository.ts';

const GameIdQuery = z.coerce.number().int().positive();

export function createMoveRouter(moves: MoveRepository): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    const gameId = GameIdQuery.parse(req.query.gameId);
    res.json(await moves.listByGame(gameId));
  });

  return router;
}