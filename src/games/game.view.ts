// Pantalla principal de la funcionalidad "games" en Rey Azul.
// Renderiza el panel de partidas sin framework usando DOM seguro (textContent).
import { gameApi } from './game.api.ts';
import type { Game } from './game.model.ts';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startGameView(): void {
  const list = byId<HTMLUListElement>('game-list');
  const count = byId<HTMLSpanElement>('game-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');
  const statusBanner = byId<HTMLParagraphElement>('status-banner');

  function render(games: Game[]): void {
    list.replaceChildren(
      ...games.map((game) => {
        const item = document.createElement('li');
        item.className = 'game-item';

        const title = document.createElement('strong');
        title.textContent = `Partida #${game.id} · ${game.playerColor} vs IA Nivel ${game.aiDifficulty}`;

        const meta = document.createElement('span');
        meta.className = 'game-meta';
        meta.textContent = `${game.timeControl} · ${game.status} (${game.result})`;

        item.append(title, meta);
        return item;
      }),
    );
    count.textContent = `(${games.length})`;
    emptyState.hidden = games.length > 0;
  }

  gameApi
    .list()
    .then((games) => {
      statusBanner.textContent = '';
      render(games);
    })
    .catch(() => {
      render([]);
      statusBanner.textContent = 'Listo para conectar partidas cuando se aplique la migración de base de datos.';
    });
}