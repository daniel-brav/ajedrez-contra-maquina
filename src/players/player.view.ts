// src/players/player.view.ts
import type { Player } from './player.model.ts';

export function renderPlayerBadge(container: HTMLElement, player: Player): void {
  container.textContent = `${player.displayName} (${player.elo} ELO)`;
}