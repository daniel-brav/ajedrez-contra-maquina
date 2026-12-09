// src/openings/opening.api.ts
import { request } from '../shared/http-client.ts';
import type { Opening } from './opening.model.ts';

export const openingApi = {
  list: () => request<Opening[]>('/openings'),
};
