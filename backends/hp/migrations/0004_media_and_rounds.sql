ALTER TABLE watched_movies RENAME TO watched_movies_legacy;
CREATE TABLE watched_movies (
  profile_key TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'movie' CHECK(media_type IN ('movie', 'tv')),
  movie_id INTEGER NOT NULL,
  movie_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(profile_key, media_type, movie_id)
);
INSERT INTO watched_movies (profile_key, media_type, movie_id, movie_json, updated_at)
SELECT profile_key, 'movie', movie_id, json_set(movie_json, '$.media_type', 'movie'), updated_at FROM watched_movies_legacy;
DROP TABLE watched_movies_legacy;
CREATE INDEX watched_profile_updated ON watched_movies(profile_key, updated_at);

ALTER TABLE rooms ADD COLUMN round_version INTEGER NOT NULL DEFAULT 1;
ALTER TABLE rooms ADD COLUMN next_page INTEGER NOT NULL DEFAULT 1;
ALTER TABLE rooms ADD COLUMN history_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE rooms ADD COLUMN round_transition TEXT;
ALTER TABLE members ADD COLUMN profile_key TEXT;
