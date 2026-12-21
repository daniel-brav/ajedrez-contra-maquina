// Modelo de la funcionalidad "games" (partidas contra la máquina en Rey Azul).
// Define los tipos y validaciones Zod compartidos entre la API y el frontend.
import { z } from 'zod';

export const PieceColorSchema = z.enum(['white', 'black']);
export type PieceColor = z.infer<typeof PieceColorSchema>;

export const PlayerColorSchema = PieceColorSchema;
export type PlayerColor = PieceColor;

export const GameStatusSchema = z.enum([
  'in_progress',
  'checkmate',
  'stalemate',
  'draw',
  'resigned',
]);
export type GameStatus = z.infer<typeof GameStatusSchema>;

export const GameResultSchema = z.enum(['1-0', '0-1', '1/2-1/2', '*']);
export type GameResult = z.infer<typeof GameResultSchema>;

export const INITIAL_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const GameIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const ListGamesQuerySchema = z.object({
  status: GameStatusSchema.optional(),
  playerId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ListGamesQuery = z.infer<typeof ListGamesQuerySchema>;

export const CreateGameInputSchema = z.object({
  playerId: z.number().int().positive(),
  playerColor: PieceColorSchema.default('white'),
  aiDifficulty: z.number().int().min(1).max(8).default(3),
  timeControl: z.string().trim().min(1).max(32).default('10+0'),
  fen: z.string().trim().min(10).max(120).default(INITIAL_FEN),
  pgn: z.string().default(''),
});

export const CreateGameSchema = CreateGameInputSchema;
export type CreateGameInput = z.infer<typeof CreateGameInputSchema>;

export const UpdateGameInputSchema = z
  .object({
    status: GameStatusSchema.optional(),
    result: GameResultSchema.optional(),
    fen: z.string().trim().min(10).max(120).optional(),
    pgn: z.string().optional(),
    aiDifficulty: z.number().int().min(1).max(8).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar la partida',
  });

export const UpdateGameSchema = UpdateGameInputSchema;
export type UpdateGameInput = z.infer<typeof UpdateGameInputSchema>;

export type Game = {
  id: number;
  playerId: number;
  playerColor: PieceColor;
  aiDifficulty: number;
  timeControl: string;
  status: GameStatus;
  result: GameResult;
  fen: string;
  pgn: string;
  createdAt: string;
  updatedAt: string;
};

export type GameRecord = Game;