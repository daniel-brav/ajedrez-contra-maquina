// Repositorio SQL de la funcionalidad "openings" con consultas parametrizadas.
import type { Pool } from '../shared/db.ts';
import type { Opening } from './opening.modelt.ts';

type OpeningRow = {
  id: number;
  eco_code: string;
  name: string;
  moves_uci: string;
};

const COLUMNS = 'id, eco_code, name, moves_uci';

function toOpening(row: OpeningRow): Opening {
  return {
    id: row.id,
    ecoCode: row.eco_code,
    name: row.name,
    movesUci: row.moves_uci,
  };
}

export function createOpeningRepository(pool: Pool) {
  return {
    async list(): Promise<Opening[]> {
      const { rows } = await pool.query<OpeningRow>(`SELECT ${COLUMNS} FROM openings ORDER BY eco_code ASC`);
      return rows.map(toOpening);
    },

    async findByEcoCode(ecoCode: string): Promise<Opening | null> {
      const { rows } = await pool.query<OpeningRow>(
        `SELECT ${COLUMNS} FROM openings WHERE eco_code = $1`,
        [ecoCode],
      );
      const row = rows[0];
      return row ? toOpening(row) : null;
    },
  };
}

export type OpeningRepository = ReturnType<typeof createOpeningRepository>;