// src/openings/opening.view.ts
import type { Opening } from './opening.modelt.ts';

export function renderOpeningTags(container: HTMLElement, openings: Opening[]): void {
  container.replaceChildren(
    ...openings.map((opening) => {
      const badge = document.createElement('span');
      badge.className = 'opening-badge';
      badge.textContent = `${opening.ecoCode} · ${opening.name}`;
      return badge;
    }),
  );
}