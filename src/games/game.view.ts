// Pantalla completa de la funcionalidad "games" en Rey Azul (Sprint 3).
// Integra DoublyLinkedList (H3.1), UndoRedoHistory (H3.2), PriorityQueue (H3.3),
// HashTable (H3.4) e importación CSV con errores línea por línea (H5.3).
import { HashTable } from '../shared/structures/hash-table.ts';
import { DoublyLinkedList } from '../shared/structures/linked-list.ts';
import { PriorityQueue } from '../shared/structures/queue.ts';
import { UndoRedoHistory } from '../shared/structures/undo-redo.ts';
import { gameApi } from './game.api.ts';
import { INITIAL_FEN, type CreateGameInput, type Game, type PieceColor } from './game.model.ts';

type GameAction =
  | { type: 'create'; game: Game }
  | { type: 'delete'; game: Game };

type EngineTask = {
  label: string;
  priority: number;
};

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
  const queueCount = document.getElementById('queue-count');
  const queueStatus = document.getElementById('queue-status');
  const processQueueBtn = document.getElementById('process-queue-btn') as HTMLButtonElement | null;
  const lookupInput = document.getElementById('game-lookup-input') as HTMLInputElement | null;
  const lookupBtn = document.getElementById('game-lookup-btn') as HTMLButtonElement | null;
  const lookupResult = document.getElementById('lookup-result');
  const csvFileInput = document.getElementById('csv-file-input') as HTMLInputElement | null;
  const csvImportBtn = document.getElementById('csv-import-btn') as HTMLButtonElement | null;
  const csvStatus = document.getElementById('csv-status');
  const csvErrorsList = document.getElementById('csv-errors');

  let games: Game[] = [];
  let busyHistory = false;

  // H3.4: tabla hash propia para buscar partidas por código ("GAME-<id>") en O(1) promedio.
  const gameIndex = new HashTable<Game>();

  // H3.2: dos pilas (Stack) para deshacer (Ctrl+Z) y rehacer (Ctrl+Y).
  const history = new UndoRedoHistory<GameAction>();

  // H3.1: lista doblemente enlazada para el historial cronológico de acciones en la sesión.
  const activityTrail = new DoublyLinkedList<string>();

  // H3.3: cola de prioridad para procesar análisis del motor (1 = IA >= 6, 2 = normal, 3 = baja).
  const engineQueue = new PriorityQueue<EngineTask>();

  function enqueueEngineTask(label: string, priority: number): void {
    engineQueue.enqueue({ label, priority }, priority);
    updateQueueControls();
  }

  function updateQueueControls(processedText?: string): void {
    if (queueCount) queueCount.textContent = `(${engineQueue.size})`;
    if (processQueueBtn) processQueueBtn.disabled = engineQueue.isEmpty();
    if (queueStatus) {
      if (processedText) {
        queueStatus.textContent = processedText;
      } else {
        const next = engineQueue.peek();
        queueStatus.textContent = next
          ? `Siguiente en cola (prioridad ${next.priority}): ${next.label}`
          : 'Sin análisis pendientes.';
      }
    }
  }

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
    gameIndex.clear();
    for (const game of games) {
      gameIndex.set(`GAME-${game.id}`, game);
    }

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
    enqueueEngineTask(`Partida eliminada: GAME-${game.id}`, 3);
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
          fen: INITIAL_FEN,
          pgn: '',
        });

        games = [created, ...games];
        history.record({ type: 'create', game: created });
        pushActivity(`Creada: GAME-${created.id} (${created.timeControl}, IA ${created.aiDifficulty})`);
        const priority = created.aiDifficulty >= 6 ? 1 : 2;
        enqueueEngineTask(`Analizar GAME-${created.id} (IA Nivel ${created.aiDifficulty})`, priority);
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

  processQueueBtn?.addEventListener('click', () => {
    const next = engineQueue.dequeue();
    if (!next) return;
    pushActivity(`Turno procesado (P${next.priority}): ${next.label}`);
    updateQueueControls(`Procesado (prioridad ${next.priority}): ${next.label}`);
    render();
  });

  lookupBtn?.addEventListener('click', () => {
    if (!lookupInput || !lookupResult) return;
    const key = lookupInput.value.trim().toUpperCase();
    if (!key) {
      lookupResult.textContent = 'Escribe un código, por ejemplo GAME-1.';
      return;
    }
    const found = gameIndex.get(key);
    lookupResult.textContent = found
      ? `Encontrada en O(1): GAME-${found.id} · ${found.playerColor} vs IA Nivel ${found.aiDifficulty} (${found.timeControl})`
      : `No existe ninguna partida con el código ${key}.`;
  });

  // H5.3: importar archivo CSV desde el navegador y mostrar errores línea por línea.
  csvImportBtn?.addEventListener('click', async () => {
    if (!csvFileInput || !csvStatus || !csvErrorsList) return;
    const file = csvFileInput.files?.[0];
    if (!file) {
      csvStatus.textContent = 'Selecciona un archivo .csv antes de importar.';
      return;
    }

    csvStatus.textContent = 'Importando CSV...';
    csvErrorsList.replaceChildren();
    try {
      const text = await file.text();
      const result = await gameApi.importCsv(text);
      csvStatus.textContent = `Importadas: ${result.imported} partidas | Errores: ${result.totalErrors}`;

      if (result.errors.length > 0) {
        csvErrorsList.replaceChildren(
          ...result.errors.slice(0, 20).map((err) => {
            const li = document.createElement('li');
            li.textContent = `Línea ${err.line}: ${err.message}`;
            return li;
          }),
        );
      }

      if (result.imported > 0) {
        pushActivity(`Importación CSV: ${result.imported} partidas cargadas`);
        enqueueEngineTask(`Carga masiva CSV: ${result.imported} partidas`, 2);
        await load();
      }
    } catch (error) {
      csvStatus.textContent = error instanceof Error ? error.message : 'Error al importar CSV';
    }
  });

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