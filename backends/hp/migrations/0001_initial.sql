PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  filters_json TEXT NOT NULL,
  deck_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS members (
  token_hash TEXT PRIMARY KEY,
  room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS members_room ON members(room_code);

CREATE TABLE IF NOT EXISTS votes (
  room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  member_hash TEXT NOT NULL REFERENCES members(token_hash) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL,
  choice TEXT NOT NULL CHECK(choice IN ('yes', 'no', 'seen')),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(room_code, member_hash, movie_id)
);
CREATE INDEX IF NOT EXISTS rooms_expiry ON rooms(expires_at);
