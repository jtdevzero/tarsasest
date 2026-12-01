import {restore} from '../../tarsas/kozos-kviz/local-logic.mjs';
const PREFIX='tarsasest.import.v1.';
const QUIZ_FIELDS=['version','durationMs','lastPoints','rounds','kind','adultConfirmed','votes','players','scores','order','turn','phase','deadline','choice'];
const PAIR_KEYS=['closer','radar','truth','match','honest','quiz','memories','future','bucket','spin','dice','jackpot','wish','scene'];
const allowed=k=>['tarsas.v1','tarsas.theme.v1','paros.preferences.v1','paros.favorite-games.v1','paros.custom.v1'].includes(k)||/^tarsas\.quiz\.local\.v1(?:\.topic\.[^\u0000-\u001f]{1,200})?$/.test(k);
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
const parse=v=>{if(typeof v==='string'&&v.length>2_000_000)throw Error('Túl nagy az átvételi adat.');if(typeof v!=='string')return v;try{return JSON.parse(v);}catch{throw Error('Az átvételi adat nem érvényes JSON.');}};
const names=v=>Array.isArray(v)&&v.length<=24&&v.every(n=>typeof n==='string'&&n.trim()&&n.length<=24)?v.slice():null;
export function collectLegacy(storage,{includePairSaved=false}={}) {
  const items={};
  for(let i=0;i<storage.length;i++) {const key=storage.key(i);if(allowed(key)&&(!key.startsWith('paros.')||key==='paros.preferences.v1'||includePairSaved))items[key]=storage.getItem(key);}
  return {format:'tarsasest-export',version:1,items};
}
export function previewImport(input,{includePairSaved=false}={}) {
  if(typeof input==='string'&&input.length>2_000_000)throw Error('Túl nagy az átvételi fájl.');
  const doc=parse(input);
  if(!plain(doc)||doc.format!=='tarsasest-export'||doc.version!==1||!plain(doc.items)||Object.keys(doc.items).length>100)throw Error('Nem támogatott átvételi fájl.');
  const records=[],ignored=[];
  for(const key of Object.keys(doc.items).sort()){
    if(!allowed(key)){ignored.push(key);continue;}
    const raw=key==='tarsas.theme.v1'&&['light','dark'].includes(doc.items[key])?doc.items[key]:parse(doc.items[key]);let payload;
    if(key==='tarsas.theme.v1') {if(!['light','dark'].includes(raw))throw Error('Hibás megjelenési beállítás.');payload=raw;}
    else if(key==='tarsas.v1') {const n=names(raw?.players);if(!n)throw Error('Hibás játékoslista.');payload={players:n};}
    else if(key==='paros.preferences.v1') {const n=names(raw?.names);if(!n||n.length!==2)throw Error('Hibás páros névlista.');payload={names:n};}
    else if(key.startsWith('tarsas.quiz.local.v1')){
      if(!plain(raw))throw Error('Hibás kvízmentés.');payload=Object.fromEntries(QUIZ_FIELDS.filter(f=>Object.hasOwn(raw,f)).map(f=>[f,raw[f]]));
      if(!restore(payload))throw Error('A kvízmentés nem támogatott vagy sérült.');
    }else if(!includePairSaved){ignored.push(key);continue;}
    else if(key==='paros.favorite-games.v1'){
      if(!Array.isArray(raw?.keys)||raw.keys.length>14||raw.keys.some(k=>!PAIR_KEYS.includes(k)))throw Error('Hibás kedvencjáték-lista.');payload={keys:[...new Set(raw.keys)]};
    }else if(key==='paros.custom.v1'){
      if(!Array.isArray(raw?.cards)||raw.cards.length>200||raw.cards.some(c=>typeof c?.t!=='string'||!c.t.trim()||c.t.length>140||!['talk','truth','dare'].includes(c.kind)))throw Error('Hibás sajátkártya-csomag.');
      payload={cards:raw.cards.map(c=>({t:c.t,kind:c.kind}))};
    }
    records.push({key,payload});
  }
  return {schemaVersion:1,records,ignored,summary:{records:records.length,quiz:records.filter(r=>r.key.startsWith('tarsas.quiz.local')).length,profiles:records.filter(r=>['tarsas.v1','paros.preferences.v1'].includes(r.key)).reduce((n,r)=>n+(r.payload.players||r.payload.names).length,0)}};
}
export async function commitImport(storage,preview,{isCurrent=()=>true}={}) {
  // A felülvizsgált adatot újra validáljuk: a UI módosítható példánya nem bizalmi határ.
  if(preview?.schemaVersion!==1||!Array.isArray(preview.records))throw Error('Hibás átvételi előnézet.');
  const safe=previewImport({format:'tarsasest-export',version:1,items:Object.fromEntries(preview.records.map(r=>[r.key,r.payload]))},{includePairSaved:true});
  const content=JSON.stringify({schemaVersion:1,records:safe.records});
  const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(content)))].map(n=>n.toString(16).padStart(2,'0')).join('');
  const key=PREFIX+digest;
  if(!isCurrent())throw Error('Az átvétel megszakadt; nem írtunk új adatot.');
  const previous=storage.getItem(key);
  if(previous!==null){if(previous!==content)throw Error('A korábbi átvételi rekord sérült.');return {key,duplicate:true};}
  storage.setItem(key,content);
  if(storage.getItem(key)!==content)throw Error('Az átvételt nem sikerült visszaellenőrizni. Az eredeti adatok megmaradtak.');
  return {key,duplicate:false};
}
