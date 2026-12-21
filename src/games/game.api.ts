// Cliente HTTP del frontend para la funcionalidad "games" en Rey Azul.
import { request } from '../shared/http-client.ts';
import type { CreateGameInput, Game, UpdateGameInput } from './game.model.ts';

export const gameApi = {
  list: () => request<Game[]>('/games'),
  findById: (id: number) => request<Game>(`/games/${id}`),
  create: (input: CreateGameInput) =>
    request<Game>('/games', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: UpdateGameInput) =>
    request<Game>(`/games/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/games/${id}`, { method: 'DELETE' }),
};