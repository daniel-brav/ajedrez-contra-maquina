// Modelo de la funcionalidad "openings" (catálogo de aperturas ECO y relación M:N con partidas).
import { z } from 'zod';

export const CreateOpeningInputSchema = z.object({
  ecoCode: z.string().trim().regex(/^[A-E][0-9]{2}$/, 'Código ECO inválido (ej. C50)'),
  name: z.string().trim().min(2).max(120),
  movesUci: z.string().trim().min(4).max(200),
});

export type CreateOpeningInput = z.infer<typeof CreateOpeningInputSchema>;

export type Opening = {
  id: number;
  ecoCode: string;
  name: string;
  movesUci: string;
};
