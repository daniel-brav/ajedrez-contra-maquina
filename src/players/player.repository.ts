// Repositorio SQL de la funcionalidad "players" con consultas parametrizadas.
import type { Pool } from '../shared/db.ts';
import type { Player } from './player.model.ts';

type PlayerRow = {
  id: number;
  username: string;
  display_name: string;
  elo: number;
  is_guest: boolean;
  created_at: Date;
};

const COLUMNS = 'id, username, display_name, elo, is_guest, created_at';

function toPlayer(row: PlayerRow): Player {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    elo: row.elo,
    isGuest: row.is_guest,
    createdAt: row.created_at.toISOString(),
  };
}

export function createPlayerRepository(pool: Pool) {
  return {
    async list(limit = 50): Promise<Player[]> {
      const { rows } = await pool.query<PlayerRow>(
        `SELECT ${COLUMNS} FROM players ORDER BY elo DESC, id ASC LIMIT $1`,
        [limit],
      );
      return rows.map(toPlayer);
    },

    async findById(id: number): Promise<Player | null> {
      const { rows } = await pool.query<PlayerRow>(`SELECT ${COLUMNS} FROM players WHERE id = $1`, [id]);
      const row = rows[0];
      return row ? toPlayer(row) : null;
    },
  };
}

export type PlayerRepository = ReturnType<typeof createPlayerRepository>;