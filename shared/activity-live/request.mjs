// Timeout covers both response headers and body. Never replay a scoring action.
export async function activityRequest(path, body, session, {fetcher = fetch, timeout = 8000} = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const origin=globalThis.location?.hostname==='jtdevzero.github.io'?'https://tarsasest-kozos-kviz.turcsanyijozsef1002.workers.dev':'';
    const response = await fetcher(origin+'/api/activity/rooms' + path, {
      method: body ? 'POST' : 'GET',
      cache: 'no-store',
      redirect: 'error',
      signal: controller.signal,
      headers: {
        ...(session ? { authorization: 'Bearer ' + session.token } : {}),
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json();
    if (!response.ok)
      throw Object.assign(Error(result.error), { status: response.status });
    return result;
  } catch (error) {
    if (controller.signal.aborted)
      throw Error('A szobaszerver nem válaszolt időben. Ellenőrizd a kapcsolatot és a játék állását.');
    if (error.status) throw error;
    throw Error('Az Activity Live szobaszerver most nem érhető el.');
  } finally {
    clearTimeout(timer);
  }
}
