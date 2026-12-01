export function normalize(text) { return String(text).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('hu'); }
export function filterGames(games, filters = {}) {
  return games.filter(g=> (!filters.product || g.product===filters.product)
    && (!filters.query || normalize(g.title+' '+g.description+' '+g.tags.join(' ')).includes(normalize(filters.query)))
    && (!filters.players || g.minPlayers<=Number(filters.players)&&g.maxPlayers>=Number(filters.players))
    && (!filters.minutes || g.minutes<=Number(filters.minutes))
    && (!filters.difficulty || g.difficulty===filters.difficulty)
    && (!filters.type || g.tags.includes(filters.type))
    && (!filters.mode || (g.modes||[g.mode]).includes(filters.mode))
    && (!filters.audience || (filters.audience==='adult'?g.adult:!g.adult)));
}
export function launchURL(game, base) {
  if(!game || game.adapter!=='legacy-document'||!/^((tarsas|paros)\/)/.test(game.href)||game.href.includes('..'))throw Error('Ismeretlen játékútvonal.');
  const url=new URL(game.href,base);
  if(url.origin!==new URL(base).origin)throw Error('A játékútvonal másik eredetre mutat.');
  return url.href;
}
