// Repositorio SQL de la funcionalidad "moves" con consultas parametrizadas.
import type { Pool } from '../shared/db.ts';
import type { Move } from './move.model.ts';

type MoveRow = {
  id: number;
  game_id: number;
  move_number: number;
  color: Move['color'];
  san: string;
  uci: string;
  fen_after: string;
  thinking_time_ms: number;
  played_at: Date;
};

const COLUMNS = 'id, game_id, move_number, color, san, uci, fen_after, thinking_time_ms, played_at';

function toMove(row: MoveRow): Move {
  return {
    id: row.id,
    gameId: row.game_id,
    moveNumber: row.move_number,
    color: row.color,
    san: row.san,
    uci: row.uci,
    fenAfter: row.fen_after,
    thinkingTimeMs: row.thinking_time_ms,
    playedAt: row.played_at.toISOString(),
  };
}

export function createMoveRepository(pool: Pool) {
  return {
    async listByGame(gameId: number): Promise<Move[]> {
      const { rows } = await pool.query<MoveRow>(
        `SELECT ${COLUMNS} FROM moves WHERE game_id = $1 ORDER BY move_number ASC, id ASC`,
        [gameId],
      );
      return rows.map(toMove);
    },
  };
}

export type MoveRepository = ReturnType<typeof createMoveRepository>;