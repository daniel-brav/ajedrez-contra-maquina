// src/moves/move.api.ts
import { request } from '../shared/http-client.ts';
import type { Move } from './move.model.ts';

export const moveApi = {
  listByGame: (gameId: number) => request<Move[]>(`/moves?gameId=${gameId}`),
};