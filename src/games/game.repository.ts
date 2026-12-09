// Repositorio SQL de la funcionalidad "games".
// Regla obligatoria: toda consulta se escribe a mano y se parametriza ($1, $2...).
import type { Pool } from '../shared/db.ts';
import type { CreateGameInput, Game, UpdateGameInput } from './game.model.ts';

type GameRow = {
  id: number;
  player_id: number;
  player_color: Game['playerColor'];
  ai_difficulty: number;
  time_control: string;
  status: Game['status'];
  result: Game['result'];
  fen: string;
  pgn: string;
  created_at: Date;
  updated_at: Date;
};

const COLUMNS =
  'id, player_id, player_color, ai_difficulty, time_control, status, result, fen, pgn, created_at, updated_at';

function toGame(row: GameRow): Game {
  return {
    id: row.id,
    playerId: row.player_id,
    playerColor: row.player_color,
    aiDifficulty: row.ai_difficulty,
    timeControl: row.time_control,
    status: row.status,
    result: row.result,
    fen: row.fen,
    pgn: row.pgn,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function createGameRepository(pool: Pool) {
  async function deleteById(id: number): Promise<boolean> {
    const result = await pool.query(`DELETE FROM games WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  return {
    async list(limit = 50, offset = 0): Promise<Game[]> {
      const { rows } = await pool.query<GameRow>(
        `SELECT ${COLUMNS} FROM games ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2`,
        [limit, offset],
      );
      return rows.map(toGame);
    },

    async findById(id: number): Promise<Game | null> {
      const { rows } = await pool.query<GameRow>(
        `SELECT ${COLUMNS} FROM games WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toGame(row) : null;
    },

    async create(input: CreateGameInput): Promise<Game> {
      const { rows } = await pool.query<GameRow>(
        `
        INSERT INTO games (
          player_id,
          player_color,
          ai_difficulty,
          time_control,
          status,
          result,
          fen,
          pgn
        )
        VALUES ($1, $2, $3, $4, 'in_progress', '*', $5, $6)
        RETURNING ${COLUMNS}
        `,
        [
          input.playerId,
          input.playerColor,
          input.aiDifficulty,
          input.timeControl,
          input.fen,
          input.pgn,
        ],
      );

      const row = rows[0];
      if (!row) {
        throw new Error('No se pudo insertar la partida en PostgreSQL');
      }
      return toGame(row);
    },

    async update(id: number, input: UpdateGameInput): Promise<Game | null> {
      const updates: string[] = [];
      const params: Array<string | number> = [];

      if (input.status !== undefined) {
        params.push(input.status);
        updates.push(`status = $${params.length}`);
      }

      if (input.result !== undefined) {
        params.push(input.result);
        updates.push(`result = $${params.length}`);
      }

      if (input.fen !== undefined) {
        params.push(input.fen);
        updates.push(`fen = $${params.length}`);
      }

      if (input.pgn !== undefined) {
        params.push(input.pgn);
        updates.push(`pgn = $${params.length}`);
      }

      if (input.aiDifficulty !== undefined) {
        params.push(input.aiDifficulty);
        updates.push(`ai_difficulty = $${params.length}`);
      }

      updates.push('updated_at = NOW()');

      params.push(id);
      const idParam = `$${params.length}`;

      const { rows } = await pool.query<GameRow>(
        `
        UPDATE games
        SET ${updates.join(', ')}
        WHERE id = ${idParam}
        RETURNING ${COLUMNS}
        `,
        params,
      );

      const row = rows[0];
      return row ? toGame(row) : null;
    },

    delete: deleteById,
    remove: deleteById,
  };
}

export type GameRepository = ReturnType<typeof createGameRepository>;