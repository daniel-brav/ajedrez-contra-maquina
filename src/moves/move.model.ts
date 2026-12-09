// Modelo de la funcionalidad "moves" (historial de jugadas en notación SAN/UCI).
import { z } from 'zod';
import {PieceColorSchema} from '../games/game.model.ts';

export const CreateMoveInputSchema = z.object({
  gameId: z.number().int().positive(),
  moveNumber: z.number().int().positive(),
  color: PieceColorSchema,
  san: z.string().trim().min(2).max(16),
  uci: z.string().trim().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/),
  fenAfter: z.string().trim().min(10).max(120),
  thinkingTimeMs: z.number().int().min(0).default(0),
});

export type CreateMoveInput = z.infer<typeof CreateMoveInputSchema>;

export type Move = {
  id: number;
  gameId: number;
  moveNumber: number;
  color: z.infer<typeof PieceColorSchema>;
  san: string;
  uci: string;
  fenAfter: string;
  thinkingTimeMs: number;
  playedAt: string;
};