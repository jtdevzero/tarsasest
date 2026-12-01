CREATE TABLE hp_rooms (
  code TEXT PRIMARY KEY,
  settings_json TEXT NOT NULL,
  deck_json TEXT NOT NULL,
  phase TEXT NOT NULL DEFAULT 'lobby' CHECK (phase IN ('lobby', 'question', 'reveal', 'end')),
  round_index INTEGER NOT NULL DEFAULT 0 CHECK (round_index >= 0),
  deadline INTEGER,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX hp_rooms_expiry ON hp_rooms(expires_at);

CREATE TABLE hp_members (
  room_code TEXT NOT NULL REFERENCES hp_rooms(code) ON DELETE CASCADE,
  id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_key TEXT NOT NULL,
  is_host INTEGER NOT NULL DEFAULT 0 CHECK (is_host IN (0, 1)),
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, id),
  UNIQUE (room_code, name_key)
);

CREATE TABLE hp_answers (
  room_code TEXT NOT NULL,
  round_index INTEGER NOT NULL CHECK (round_index >= 0),
  member_id TEXT NOT NULL,
  answer_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, round_index, member_id),
  FOREIGN KEY (room_code, member_id) REFERENCES hp_members(room_code, id) ON DELETE CASCADE
);
