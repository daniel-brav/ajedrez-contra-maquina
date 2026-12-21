// Rutas HTTP completas de la funcionalidad "games" (H5.1).
import { Router } from 'express';
import { z } from 'zod';
import {
  CreateGameInputSchema,
  UpdateGameInputSchema,
} from './game.model.ts';
import type { GameRepository } from './game.repository.ts';

const IdParam = z.coerce.number().int().positive();

function getPgErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function createGameRouter(games: GameRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await games.list());
  });

  router.get('/:id', async (req, res) => {
    const parsedId = IdParam.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({ error: 'ID de partida inválido' });
      return;
    }

    const game = await games.findById(parsedId.data);
    if (!game) {
      res.status(404).json({ error: 'Partida no encontrada' });
      return;
    }
    res.json(game);
  });

  router.post('/', async (req, res) => {
    const parsedBody = CreateGameInputSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error: 'Datos de partida inválidos',
        details: parsedBody.error.flatten(),
      });
      return;
    }

    try {
      const created = await games.create(parsedBody.data);
      res.status(201).json(created);
    } catch (error: unknown) {
      const pgCode = getPgErrorCode(error);
      if (pgCode === '23503') {
        res.status(400).json({ error: 'El playerId indicado no existe' });
        return;
      }
      if (pgCode === '23514') {
        res.status(400).json({ error: 'Violación de restricción CHECK en games' });
        return;
      }
      res.status(500).json({
        error: 'Error al crear la partida',
        detail: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  });

  router.patch('/:id', async (req, res) => {
    const parsedId = IdParam.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({ error: 'ID de partida inválido' });
      return;
    }

    const parsedBody = UpdateGameInputSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error: 'Datos de actualización inválidos',
        details: parsedBody.error.flatten(),
      });
      return;
    }

    try {
      const updated = await games.update(parsedId.data, parsedBody.data);
      if (!updated) {
        res.status(404).json({ error: 'Partida no encontrada' });
        return;
      }
      res.json(updated);
    } catch (error: unknown) {
      const pgCode = getPgErrorCode(error);
      if (pgCode === '23514') {
        res.status(400).json({ error: 'Violación de restricción CHECK en games' });
        return;
      }
      res.status(500).json({
        error: 'Error al actualizar la partida',
        detail: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  });

  router.delete('/:id', async (req, res) => {
    const parsedId = IdParam.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({ error: 'ID de partida inválido' });
      return;
    }

    try {
      const deleted = await games.delete(parsedId.data);
      if (!deleted) {
        res.status(404).json({ error: 'Partida no encontrada' });
        return;
      }
      res.status(200).json({ deleted: true, id: parsedId.data });
    } catch (error: unknown) {
      res.status(500).json({
        error: 'Error al eliminar la partida',
        detail: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  });

  return router;
}