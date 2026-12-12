import { DatabaseSync } from 'node:sqlite';

// A single Node process owns the database. Each accepted revision is one atomic write.
export function openRooms(filename = ':memory:') {
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA synchronous = FULL;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS activity_v1 (
      code TEXT PRIMARY KEY, expires INTEGER NOT NULL, snapshot TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS activity_expiry ON activity_v1(expires);
  `);
  const count = db.prepare('SELECT count(*) AS n FROM activity_v1');
  const read = db.prepare('SELECT snapshot FROM activity_v1 WHERE code = ?');
  const purge = db.prepare('DELETE FROM activity_v1 WHERE expires <= ?');
  const save = db.prepare(`INSERT INTO activity_v1 VALUES (?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET snapshot = excluded.snapshot`);
  return {
    get size() { return count.get().n; },
    has(code) { return !!read.get(code); },
    get(code) {
      const row = read.get(code);
      return row && JSON.parse(row.snapshot);
    },
    save(room) { save.run(room.code, room.expires, JSON.stringify(room)); },
    expire(time) { purge.run(time); },
    close() { db.close(); },
  };
}
