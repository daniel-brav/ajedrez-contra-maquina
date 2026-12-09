// src/engines/engine.repository.ts
import type { EngineLevel, EngineProfile } from './engine.model.ts';

const PROFILES: readonly EngineProfile[] = [
  { level: 1, label: 'Aprendiz', estimatedElo: 800, searchDepth: 1 },
  { level: 2, label: 'Aficionado', estimatedElo: 1050, searchDepth: 2 },
  { level: 3, label: 'Club', estimatedElo: 1300, searchDepth: 2 },
  { level: 4, label: 'Táctico', estimatedElo: 1550, searchDepth: 3 },
  { level: 5, label: 'Avanzado', estimatedElo: 1800, searchDepth: 3 },
  { level: 6, label: 'Experto', estimatedElo: 2050, searchDepth: 4 },
  { level: 7, label: 'Maestro', estimatedElo: 2300, searchDepth: 4 },
  { level: 8, label: 'Rey Azul Máximo', estimatedElo: 2550, searchDepth: 5 },
];

export function createEngineRepository() {
  return {
    listProfiles(): EngineProfile[] {
      return [...PROFILES];
    },

    findByLevel(level: EngineLevel): EngineProfile | null {
      return PROFILES.find((profile) => profile.level === level) ?? null;
    },
  };
}

export type EngineRepository = ReturnType<typeof createEngineRepository>;