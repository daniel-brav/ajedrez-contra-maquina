// Pantalla principal de la funcionalidad "games" en Rey Azul.
// Conecta DoublyLinkedList (H3.1) y UndoRedoHistory con Stack (H3.2) al DOM seguro.
import { DoublyLinkedList } from '../shared/structures/linked-list.ts';
import { UndoRedoHistory } from '../shared/structures/undo-redo.ts';
import { gameApi } from './game.api.ts';
import type { CreateGameInput, Game, PieceColor } from './game.model.ts';

type GameAction =
  | { type: 'create'; game: Game }
  | { type: 'delete'; game: Game };

function toCreateInput(game: Game): CreateGameInput {
  return {
    playerId: game.playerId,
    playerColor: game.playerColor,
    aiDifficulty: game.aiDifficulty,
    timeControl: game.timeControl,
    fen: game.fen,
    pgn: game.pgn,
  };
}

export function startGameView(): void {
  const form = document.getElementById('game-form') as HTMLFormElement | null;
  const playerIdInput = document.getElementById('game-player-id') as HTMLInputElement | null;
  const colorSelect = document.getElementById('game-color') as HTMLSelectElement | null;
  const difficultyInput = document.getElementById('game-difficulty') as HTMLInputElement | null;
  const timeControlInput = document.getElementById('game-time-control') as HTMLInputElement | null;
  const formError = document.getElementById('form-error');
  const list = document.getElementById('game-list');
  const count = document.getElementById('game-count');
  const emptyState = document.getElementById('empty-state') as HTMLParagraphElement | null;
  const statusBanner = document.getElementById('status-banner');
  const undoBtn = document.getElementById('undo-btn') as HTMLButtonElement | null;
  const redoBtn = document.getElementById('redo-btn') as HTMLButtonElement | null;
  const historyStatus = document.getElementById('history-status');
  const activityList = document.getElementById('activity-list');

  let games: Game[] = [];
  let busyHistory = false;

  // H3.2: dos pilas (Stack) para deshacer (Ctrl+Z) y rehacer (Ctrl+Y).
  const history = new UndoRedoHistory<GameAction>();

  // H3.1: lista doblemente enlazada para el historial cronológico de la sesión (máximo 10).
  const activityTrail = new DoublyLinkedList<string>();

  function pushActivity(message: string): void {
    activityTrail.prepend(message);
    if (activityTrail.size > 10) {
      activityTrail.removeAt(activityTrail.size - 1);
    }
  }

  function updateHistoryControls(statusMessage?: string): void {
    if (undoBtn) undoBtn.disabled = !history.canUndo();
    if (redoBtn) redoBtn.disabled = !history.canRedo();
    if (historyStatus && statusMessage !== undefined) {
      historyStatus.textContent = statusMessage;
    }
  }

  function render(): void {
    if (list) {
      list.replaceChildren(
        ...games.map((game) => {
          const item = document.createElement('li');
          item.className = 'game-item';

          const title = document.createElement('strong');
          title.textContent = `Partida GAME-${game.id} · ${game.playerColor} vs IA Nivel ${game.aiDifficulty}`;

          const meta = document.createElement('span');
          meta.className = 'game-meta';
          meta.textContent = ` (${game.timeControl} · ${game.status} · ${game.result}) `;

          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.textContent = 'Eliminar';
          removeBtn.addEventListener('click', () => void removeGame(game));

          item.append(title, meta, removeBtn);
          return item;
        }),
      );
    }

    if (count) count.textContent = `(${games.length})`;
    if (emptyState) emptyState.hidden = games.length > 0;

    if (activityList) {
      activityList.replaceChildren(
        ...activityTrail.toArray().map((entry) => {
          const li = document.createElement('li');
          li.textContent = entry;
          return li;
        }),
      );
    }

    updateHistoryControls();
  }

  async function load(): Promise<void> {
    try {
      games = await gameApi.list();
      if (statusBanner) statusBanner.textContent = '';
      render();
    } catch {
      render();
      if (statusBanner) {
        statusBanner.textContent = 'No se pudieron cargar las partidas desde la API.';
      }
    }
  }

  async function removeGame(game: Game): Promise<void> {
    await gameApi.remove(game.id);
    games = games.filter((g) => g.id !== game.id);
    history.record({ type: 'delete', game });
    pushActivity(`Eliminada: GAME-${game.id} (${game.timeControl})`);
    updateHistoryControls(`Eliminaste GAME-${game.id}. Pulsa Ctrl+Z para deshacer.`);
    render();
  }

  async function handleUndo(): Promise<void> {
    if (busyHistory) return;
    const action = history.undo();
    if (!action) return;

    busyHistory = true;
    try {
      if (action.type === 'create') {
        await gameApi.remove(action.game.id);
        games = games.filter((g) => g.id !== action.game.id);
        pushActivity(`Deshacer creación: GAME-${action.game.id}`);
        updateHistoryControls(`Se deshizo la creación de GAME-${action.game.id}.`);
      } else {
        const restored = await gameApi.create(toCreateInput(action.game));
        action.game = restored;
        games = [restored, ...games];
        pushActivity(`Deshacer eliminación: restaurada GAME-${restored.id}`);
        updateHistoryControls(`Se restauró la partida GAME-${restored.id}.`);
      }
      render();
    } catch (error) {
      if (formError) {
        formError.textContent = error instanceof Error ? error.message : 'No se pudo deshacer';
      }
    } finally {
      busyHistory = false;
    }
  }

  async function handleRedo(): Promise<void> {
    if (busyHistory) return;
    const action = history.redo();
    if (!action) return;

    busyHistory = true;
    try {
      if (action.type === 'create') {
        const recreated = await gameApi.create(toCreateInput(action.game));
        action.game = recreated;
        games = [recreated, ...games];
        pushActivity(`Rehacer creación: GAME-${recreated.id}`);
        updateHistoryControls(`Se rehizo la creación de GAME-${recreated.id}.`);
      } else {
        await gameApi.remove(action.game.id);
        games = games.filter((g) => g.id !== action.game.id);
        pushActivity(`Rehacer eliminación: GAME-${action.game.id}`);
        updateHistoryControls(`Se volvió a eliminar GAME-${action.game.id}.`);
      }
      render();
    } catch (error) {
      if (formError) {
        formError.textContent = error instanceof Error ? error.message : 'No se pudo rehacer';
      }
    } finally {
      busyHistory = false;
    }
  }

  if (form && colorSelect && difficultyInput && timeControlInput) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (formError) formError.textContent = '';

      try {
        const playerId = playerIdInput?.value ? Number(playerIdInput.value) : 1;
        const playerColor = (colorSelect.value === 'black' ? 'black' : 'white') as PieceColor;
        const aiDifficulty = Number(difficultyInput.value);
        const timeControl = timeControlInput.value.trim();

        const created = await gameApi.create({
          playerId,
          playerColor,
          aiDifficulty,
          timeControl,
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          pgn: '',
        });

        games = [created, ...games];
        history.record({ type: 'create', game: created });
        pushActivity(`Creada: GAME-${created.id} (${created.timeControl}, IA ${created.aiDifficulty})`);
        updateHistoryControls(`Creaste GAME-${created.id}. Pulsa Ctrl+Z para deshacer.`);
        render();
      } catch (error) {
        if (formError) {
          formError.textContent = error instanceof Error ? error.message : 'No se pudo crear la partida';
        }
      }
    });
  }

  undoBtn?.addEventListener('click', () => void handleUndo());
  redoBtn?.addEventListener('click', () => void handleRedo());

  // Atajos globales: Ctrl+Z (Deshacer) y Ctrl+Y / Ctrl+Shift+Z (Rehacer).
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;

    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
      event.preventDefault();
      void handleUndo();
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
      event.preventDefault();
      void handleRedo();
    }
  });

  void load();
}