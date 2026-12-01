CREATE TABLE IF NOT EXISTS watched_movies (
  profile_key TEXT NOT NULL,
  movie_id INTEGER NOT NULL,
  movie_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(profile_key, movie_id)
);

CREATE INDEX IF NOT EXISTS watched_profile_updated ON watched_movies(profile_key, updated_at);
