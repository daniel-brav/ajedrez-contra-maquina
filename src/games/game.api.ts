// Cliente HTTP del frontend para la funcionalidad "games".
import { request } from '../shared/http-client.ts';
import type { Game } from './game.model.ts';

export const gameApi = {
  list: () => request<Game[]>('/games'),
  findById: (id: number) => request<Game>(`/games/${id}`),
};