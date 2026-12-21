// Modelo de la funcionalidad "players" (jugadores y perfiles invitados de Rey Azul).
import { z } from 'zod';

export const CreatePlayerInputSchema = z.object({
  username: z.string().trim().min(3).max(40),
  displayName: z.string().trim().min(1).max(80),
  elo: z.number().int().min(100).max(3500).default(1200),
  isGuest: z.boolean().default(true),
});

export type CreatePlayerInput = z.infer<typeof CreatePlayerInputSchema>;

export type Player = {
  id: number;
  username: string;
  displayName: string;
  elo: number;
  isGuest: boolean;
  createdAt: string;
};