// src/players/player.api.ts
import { request } from '../shared/http-client.ts';
import type { Player } from './player.model.ts';

export const playerApi = {
  list: () => request<Player[]>('/players'),
  findById: (id: number) => request<Player>(`/players/${id}`),
};