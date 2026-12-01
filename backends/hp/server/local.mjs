import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFile, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createInterface } from 'node:readline';
import worker from './worker.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicRoot = path.join(root, 'public');

export async function applyLocalMigrations(database) {
  database.exec('CREATE TABLE IF NOT EXISTS _maeste_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at INTEGER NOT NULL)');
  const directory = path.join(root, 'migrations');
  const files = (await readdir(directory)).filter(name => /^\d+.*\.sql$/.test(name)).sort();
  for (const name of files) {
    const sql = await readFile(path.join(directory, name), 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const prior = database.prepare('SELECT checksum FROM _maeste_migrations WHERE name = ?').get(name);
    if (prior) {
      if (prior.checksum !== checksum) throw new Error(`An applied migration changed: ${name}`);
      continue;
    }
    database.exec('BEGIN IMMEDIATE');
    try {
      database.exec(sql);
      database.prepare('INSERT INTO _maeste_migrations (name, checksum, applied_at) VALUES (?, ?, ?)').run(name, checksum, Date.now());
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }
}

export function createD1(database) {
  function prepared(sql, values = []) {
    return {
      bind(...args) { return prepared(sql, args); },
      async first(column) {
        const row = database.prepare(sql).get(...values);
        return row ? column ? row[column] : { ...row } : null;
      },
      async all() { return { success: true, results: database.prepare(sql).all(...values).map(row => ({ ...row })) }; },
      async run() {
        return this._run();
      },
      _run() {
        const result = database.prepare(sql).run(...values);
        return { success: true, meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) }, results: [] };
      },
    };
  }
  return {
    prepare: prepared,
    async batch(statements) {
      database.exec('BEGIN IMMEDIATE');
      try {
        const result = [];
        for (const statement of statements) result.push(statement._run());
        database.exec('COMMIT');
        return result;
      } catch (error) { database.exec('ROLLBACK'); throw error; }
    },
  };
}

export async function startLocal(options = {}) {
  const env = { ...process.env, ...options.env };
  const dataPath = env.MAESTE_DB_PATH || path.join(root, '.data', 'maeste.sqlite');
  if (dataPath !== ':memory:') await mkdir(path.dirname(dataPath), { recursive: true });
  const database = new DatabaseSync(dataPath);
  database.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  await applyLocalMigrations(database);
  env.DB = createD1(database);
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
  env.ASSETS = {
    async fetch(request) {
      if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405 });
      let pathname;
      try { pathname = decodeURIComponent(new URL(request.url).pathname); } catch { return new Response('Bad URL', { status: 400 }); }
      if (pathname === '/') pathname = '/index.html';
      const resolved = path.resolve(publicRoot, `.${pathname}`);
      if (!resolved.startsWith(`${publicRoot}${path.sep}`)) return new Response('Forbidden', { status: 403 });
      try {
        const data = await readFile(resolved);
        return new Response(request.method === 'HEAD' ? null : data, { headers: {
          'Content-Type': types[path.extname(resolved)] || 'application/octet-stream',
          'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
        } });
      } catch { return new Response('Not found', { status: 404 }); }
    },
  };
  const server = http.createServer(async (req, res) => {
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 16384) { res.writeHead(413); res.end('Request too large'); return; }
        chunks.push(chunk);
      }
      const host = req.headers.host || 'localhost:3000';
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) if (value) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
      const init = { method: req.method, headers };
      if (!['GET', 'HEAD'].includes(req.method)) init.body = Buffer.concat(chunks);
      const response = await worker.fetch(new Request(`http://${host}${req.url}`, init), env);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('A kérés feldolgozása nem sikerült.'); }
  });
  const port = Number(options.port ?? env.PORT ?? 3000);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, options.hostname || env.HOST || '0.0.0.0', resolve);
  });
  if (!options.quiet) console.log(`MaEste elindult: http://localhost:${server.address().port}`);
  return { server, database, env, port: server.address().port };
}

async function main() {
  let env = {};
  if (process.argv.includes('--stdin-secrets')) {
    console.log('Ready for private startup JSON on stdin.');
    const lines = createInterface({ input: process.stdin, terminal: false });
    const line = await new Promise(resolve => lines.once('line', resolve));
    lines.close();
    let body;
    try { body = JSON.parse(line); } catch { throw new Error('Invalid startup configuration.'); }
    for (const key of ['TMDB_TOKEN', 'TMDB_API_KEY', 'TMDB_READ_ACCESS_TOKEN']) {
      if (typeof body[key] === 'string') env[key] = body[key];
    }
  }
  const { server, database } = await startLocal({ env });
  const stop = () => server.close(() => { database.close(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(() => { console.error('A MaEste indítása nem sikerült. Ellenőrizd a beállításokat.'); process.exitCode = 1; });
