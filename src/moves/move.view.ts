// src/moves/move.view.ts
import type { Move } from './move.model.ts';

export function renderMoveList(container: HTMLElement, moves: Move[]): void {
  container.replaceChildren(
    ...moves.map((move) => {
      const item = document.createElement('li');
      item.textContent = `${move.moveNumber}. ${move.color === 'white' ? 'B' : 'N'} ${move.san}`;
      return item;
    }),
  );
}