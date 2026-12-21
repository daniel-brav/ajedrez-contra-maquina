// src/engines/engine.api.ts
import { request } from '../shared/http-client.ts';
import type { EngineProfile } from './engine.model.ts';

export const engineApi = {
  listLevels: () => request<EngineProfile[]>('/engines/levels'),
};