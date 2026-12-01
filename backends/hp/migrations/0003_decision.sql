CREATE TABLE IF NOT EXISTS decision_rounds (
  room_code TEXT PRIMARY KEY REFERENCES rooms(code) ON DELETE CASCADE,
  version TEXT NOT NULL,
  candidates_json TEXT NOT NULL,
  winner_movie_id INTEGER,
  resolution TEXT CHECK(resolution IN ('agreement', 'draw')),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS decision_ballots (
  room_code TEXT NOT NULL REFERENCES decision_rounds(room_code) ON DELETE CASCADE,
  member_hash TEXT NOT NULL REFERENCES members(token_hash) ON DELETE CASCADE,
  round_version TEXT NOT NULL,
  movie_id INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(room_code, member_hash)
);
