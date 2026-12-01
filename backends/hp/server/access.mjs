const encoder = new TextEncoder();
export const ACCESS_TTL = 12 * 60 * 60 * 1000;

export class AccessError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

function fromHex(value) { return Uint8Array.from(value.match(/../g), byte => parseInt(byte, 16)); }
function hex(value) { return [...new Uint8Array(value)].map(byte => byte.toString(16).padStart(2, '0')).join(''); }

// A partial configuration must never silently turn the password gate off.
export function accessConfiguration(env) {
  const fields = [env.APP_ACCESS_REQUIRED, env.APP_PASSWORD_VERIFIER, env.APP_SESSION_SECRET];
  if (fields.every(value => value === undefined || value === null)) return { required: false };
  const verifier = typeof env.APP_PASSWORD_VERIFIER === 'string'
    ? env.APP_PASSWORD_VERIFIER.match(/^pbkdf2-sha256\$100000\$([a-f0-9]{32})\$([a-f0-9]{64})$/) : null;
  if (env.APP_ACCESS_REQUIRED !== '1' || !verifier || !/^[a-f0-9]{64}$/.test(env.APP_SESSION_SECRET || '')) {
    throw new AccessError(503, 'A belépés beállítása most nem érhető el. Próbáld újra később.', 'ACCESS_UNAVAILABLE');
  }
  return { required: true, salt: fromHex(verifier[1]), digest: fromHex(verifier[2]), secret: fromHex(env.APP_SESSION_SECRET) };
}

async function signingKey(config) {
  return crypto.subtle.importKey('raw', config.secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function verifyPassword(password, config) {
  if (typeof password !== 'string' || !password.length || password.length > 512) return false;
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const digest = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: config.salt, iterations: 100000 }, key, 256));
  let difference = 0;
  for (let i = 0; i < digest.length; i++) difference |= digest[i] ^ config.digest[i];
  return difference === 0;
}

export async function issueAccessToken(config, now = Date.now()) {
  const expiresAt = now + ACCESS_TTL;
  const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
  const payload = `v1.${now}.${expiresAt}.${nonce}`;
  const signature = hex(await crypto.subtle.sign('HMAC', await signingKey(config), encoder.encode(payload)));
  return { token: `${payload}.${signature}`, expiresAt };
}

export async function validAccessToken(token, config, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 160) return false;
  const match = token.match(/^v1\.(\d{13})\.(\d{13})\.([a-f0-9]{32})\.([a-f0-9]{64})$/);
  if (!match) return false;
  const issued = Number(match[1]), expires = Number(match[2]);
  if (issued > now + 30000 || expires <= now || expires - issued !== ACCESS_TTL) return false;
  const payload = token.slice(0, token.lastIndexOf('.'));
  return crypto.subtle.verify('HMAC', await signingKey(config), fromHex(match[4]), encoder.encode(payload));
}

export async function authenticated(request, config) {
  return !config.required || validAccessToken(request.headers.get('X-Maeste-Access'), config);
}
