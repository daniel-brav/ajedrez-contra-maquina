CREATE TABLE IF NOT EXISTS players (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  elo INTEGER NOT NULL CHECK (elo BETWEEN 100 AND 3500),
  is_guest BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS games (
  id BIGSERIAL PRIMARY KEY,
  player_id BIGINT NOT NULL REFERENCES players(id) ON DELETE RESTRICT,
  player_color VARCHAR(10) NOT NULL CHECK (player_color IN ('white', 'black')),
  ai_difficulty SMALLINT NOT NULL CHECK (ai_difficulty BETWEEN 1 AND 8),
  time_control VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('in_progress', 'checkmate', 'stalemate', 'draw', 'resigned')),
  result VARCHAR(10) NOT NULL CHECK (result IN ('1-0', '0-1', '1/2-1/2', '*')),
  fen TEXT NOT NULL,
  pgn TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS moves (
  id BIGSERIAL PRIMARY KEY,
  game_id BIGINT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  move_number INTEGER NOT NULL CHECK (move_number > 0),
  color VARCHAR(10) NOT NULL CHECK (color IN ('white', 'black')),
  san VARCHAR(16) NOT NULL,
  uci VARCHAR(16) NOT NULL,
  fen_after TEXT NOT NULL,
  thinking_time_ms INTEGER NOT NULL CHECK (thinking_time_ms >= 0),
  played_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_moves_game_move_color UNIQUE (game_id, move_number, color)
);

CREATE TABLE IF NOT EXISTS openings (
  id BIGSERIAL PRIMARY KEY,
  eco_code VARCHAR(5) NOT NULL UNIQUE CHECK (eco_code ~ '^[A-E][0-9]{2}$'),
  name VARCHAR(150) NOT NULL,
  moves_uci TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS game_openings (
  game_id BIGINT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  opening_id BIGINT NOT NULL REFERENCES openings(id) ON DELETE CASCADE,
  detected_at_move INTEGER NOT NULL CHECK (detected_at_move > 0),
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (game_id, opening_id)
);

CREATE INDEX IF NOT EXISTS idx_games_player_id ON games(player_id);
CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
CREATE INDEX IF NOT EXISTS idx_moves_game_id ON moves(game_id);
CREATE INDEX IF NOT EXISTS idx_game_openings_opening_id ON game_openings(opening_id);