// Modelo de la funcionalidad "engines" (niveles y evaluación de la IA de Rey Azul).
import { z } from 'zod';

export const EngineLevelSchema = z.number().int().min(1).max(8);
export type EngineLevel = z.infer<typeof EngineLevelSchema>;

export const EngineEvaluationRequestSchema = z.object({
  fen: z.string().trim().min(10).max(120),
  difficulty: EngineLevelSchema.default(3),
  maxDepth: z.number().int().min(1).max(6).default(3),
});

export type EngineEvaluationRequest = z.infer<typeof EngineEvaluationRequestSchema>;

export type EngineProfile = {
  level: EngineLevel;
  label: string;
  estimatedElo: number;
  searchDepth: number;
};

export type EngineSuggestion = {
  bestMoveUci: string;
  scoreCentipawns: number;
  depthReached: number;
};