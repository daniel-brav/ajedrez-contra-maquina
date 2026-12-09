// src/engines/engine.view.ts
import type { EngineProfile } from './engine.model.ts';

export function renderEngineLevels(select: HTMLSelectElement, profiles: EngineProfile[]): void {
  select.replaceChildren(
    ...profiles.map((profile) => {
      const option = document.createElement('option');
      option.value = String(profile.level);
      option.textContent = `Nivel ${profile.level} · ${profile.label} (~${profile.estimatedElo} ELO)`;
      return option;
    }),
  );
}