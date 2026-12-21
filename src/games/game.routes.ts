// Rutas HTTP de la funcionalidad "games" (H5.1 + H5.2 + H5.3).
import express, { Router } from 'express';
import { z } from 'zod';
import type { OperationLog } from '../shared/operation-log.ts';
import { gamesToCsv, parseGameCsv } from './game.csv.ts';
import { CreateGameInputSchema, UpdateGameInputSchema } from './game.model.ts';
import type { GameRepository } from './game.repository.ts';

const IdParam = z.coerce.number().int().positive();

function getPgErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function createGameRouter(
  games: GameRepository,
  operationLog?: OperationLog,
): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await games.list());
  });

  // H5.2: respaldo JSON descargable de las partidas actuales.
  router.get('/backup', async (_req, res) => {
    const items = await games.list(500, 0);
    res.setHeader('Content-Disposition', 'attachment; filename="rey-azul-backup.json"');
    res.json({
      exportedAt: new Date().toISOString(),
      total: items.length,
      games: items,
    });
  });

  // H5.3: exportar partidas a archivo CSV.
  router.get('/export.csv', async (_req, res) => {
    const items = await games.list(1000, 0);
    const csv = gamesToCsv(items);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rey-azul-partidas.csv"');
    res.send(csv);
  });

  // H5.3: importar partidas masivamente desde CSV reportando errores línea por línea.
  router.post(
    '/import',
    express.text({ type: ['text/csv', 'text/plain'], limit: '2mb' }),
    async (req, res) => {
      const csvText =
        typeof req.body === 'string'
          ? req.body
          : typeof (req.body as { csv?: unknown } | undefined)?.csv === 'string'
            ? (req.body as { csv: string }).csv
            : '';

      const { valid, errors } = parseGameCsv(csvText);

      try {
        const imported = await games.createMany(valid);

        if (imported > 0) {
          await operationLog?.write({ action: 'import_csv', entity: 'game', id: imported });
        }

        const status = imported === 0 && errors.length > 0 ? 400 : 201;
        res.status(status).json({
          imported,
          totalErrors: errors.length,
          errors,
        });
      } catch (error: unknown) {
        const pgCode = getPgErrorCode(error);
        if (pgCode === '23503') {
          res.status(400).json({ error: 'Alguna fila referencia un playerId inexistente' });
          return;
        }
        res.status(500).json({
          error: 'Error al importar partidas CSV',
          detail: error instanceof Error ? error.message : 'Error desconocido',
        });
      }
    },
  );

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
      await operationLog?.write({ action: 'create', entity: 'game', id: created.id });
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
      await operationLog?.write({ action: 'update', entity: 'game', id: updated.id });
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
      await operationLog?.write({ action: 'delete', entity: 'game', id: parsedId.data });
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