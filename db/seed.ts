import { Pool } from 'pg';
import { logger } from '../src/shared/logger.ts';

const connectionString =
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@127.0.0.1:5433/app';
const pool = new Pool({ connectionString });

const PLAYERS_COUNT = 200;
const OPENINGS_COUNT = 60;
const GAMES_COUNT = 1500;
const MOVES_COUNT = 6800;
const GAME_OPENINGS_COUNT = 1440;
const TOTAL_RECORDS =
  PLAYERS_COUNT + OPENINGS_COUNT + GAMES_COUNT + MOVES_COUNT + GAME_OPENINGS_COUNT;

export async function seedDatabase(): Promise<number> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(`
      TRUNCATE TABLE
        game_openings,
        moves,
        games,
        openings,
        players
      RESTART IDENTITY CASCADE
    `);

    await client.query(
      `
      INSERT INTO players (username, display_name, elo, is_guest, created_at)
      SELECT
        format('rey_azul_player_%04s', g),
        format('Jugador Rey Azul %s', g),
        900 + ((g * 37) % 1801),
        (g % 5 = 0),
        NOW() - make_interval(days => (g % 90))
      FROM generate_series(1, $1::int) AS g
      `,
      [PLAYERS_COUNT],
    );

    await client.query(
      `
      INSERT INTO openings (eco_code, name, moves_uci)
      SELECT
        format('%s%02s',
          (ARRAY['A', 'B', 'C', 'D', 'E'])[1 + ((g - 1) % 5)],
          (g - 1) % 100
        ),
        format('Apertura Rey Azul ECO #%s', g),
        'e2e4 e7e5 g1f3 b8c6'
      FROM generate_series(1, $1::int) AS g
      `,
      [OPENINGS_COUNT],
    );

    await client.query(
      `
      INSERT INTO games (
        player_id,
        player_color,
        ai_difficulty,
        time_control,
        status,
        result,
        fen,
        pgn,
        created_at,
        updated_at
      )
      SELECT
        1 + ((g - 1) % $1::int),
        CASE WHEN g % 2 = 0 THEN 'black' ELSE 'white' END,
        1 + ((g - 1) % 8),
        (ARRAY['3+0', '5+0', '10+0', '15+10'])[1 + ((g - 1) % 4)],
        st.status,
        st.result,
        'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
        format('[Event "Rey Azul vs IA"]\n1. e4 e5 %s', st.result),
        NOW() - make_interval(mins => g * 5),
        NOW() - make_interval(mins => g * 3)
      FROM generate_series(1, $2::int) AS g
      CROSS JOIN LATERAL (
        SELECT
          CASE (g % 5)
            WHEN 0 THEN 'in_progress'
            WHEN 1 THEN 'checkmate'
            WHEN 2 THEN 'stalemate'
            WHEN 3 THEN 'draw'
            ELSE 'resigned'
          END AS status,
          CASE (g % 5)
            WHEN 0 THEN '*'
            WHEN 1 THEN CASE WHEN g % 2 = 0 THEN '0-1' ELSE '1-0' END
            WHEN 2 THEN '1/2-1/2'
            WHEN 3 THEN '1/2-1/2'
            ELSE CASE WHEN g % 2 = 0 THEN '1-0' ELSE '0-1' END
          END AS result
      ) AS st
      `,
      [PLAYERS_COUNT, GAMES_COUNT],
    );

    await client.query(
      `
      INSERT INTO moves (
        game_id,
        move_number,
        color,
        san,
        uci,
        fen_after,
        thinking_time_ms,
        played_at
      )
      SELECT
        1 + ((m - 1) % $1::int),
        1 + ((m - 1) / ($1::int * 2)),
        CASE WHEN ((m - 1) / $1::int) % 2 = 0 THEN 'white' ELSE 'black' END,
        (ARRAY['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'd3', 'Nf6'])[1 + ((m - 1) % 8)],
        (ARRAY['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'd2d3', 'g8f6'])[1 + ((m - 1) % 8)],
        'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        120 + ((m * 29) % 2400),
        NOW() - make_interval(secs => m * 15)
      FROM generate_series(1, $2::int) AS m
      `,
      [GAMES_COUNT, MOVES_COUNT],
    );

    await client.query(
      `
      INSERT INTO game_openings (
        game_id,
        opening_id,
        detected_at_move,
        is_primary
      )
      SELECT
        1 + ((k - 1) % $1::int),
        1 + (((k - 1) * 7) % $2::int),
        1 + ((k - 1) % 6),
        TRUE
      FROM generate_series(1, $3::int) AS k
      ON CONFLICT (game_id, opening_id) DO NOTHING
      `,
      [GAMES_COUNT, OPENINGS_COUNT, GAME_OPENINGS_COUNT],
    );

    const countResult = await client.query<{ total: string }>(`
      SELECT
        (SELECT COUNT(*) FROM players) +
        (SELECT COUNT(*) FROM openings) +
        (SELECT COUNT(*) FROM games) +
        (SELECT COUNT(*) FROM moves) +
        (SELECT COUNT(*) FROM game_openings) AS total
    `);

    await client.query('COMMIT');

    const insertedTotal = Number(countResult.rows[0]?.total ?? '0');
    logger.info(
      `Seed completado para Rey Azul: ${insertedTotal}/${TOTAL_RECORDS} registros`,
    );
    return insertedTotal;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

const isDirectExecution =
  typeof process.argv[1] === 'string' && process.argv[1].endsWith('seed.ts');

if (isDirectExecution) {
  seedDatabase()
    .then(async (total) => {
      logger.info(`Registros insertados en PostgreSQL: ${total}`);
      await pool.end();
    })
    .catch(async (error: unknown) => {
      const detail = error instanceof Error ? error.message : String(error);
      logger.error(`Error ejecutando db/seed.ts: ${detail}`);
      await pool.end();
      process.exitCode = 1;
    });
}