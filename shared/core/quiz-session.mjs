import {createGame,restore,begin,answer,advance,questionFor,ranking} from '../../tarsas/kozos-kviz/local-logic.mjs';
export {begin,answer,advance,questionFor,ranking};
export const ACTIVE_KEY='tarsasest.quiz.run.v1';
export const CONTENT_VERSION='source-bank-v7';
const FIELDS=['version','durationMs','lastPoints','rounds','kind','adultConfirmed','votes','players','scores','order','turn','phase','deadline','choice'];
export function validatedGame(value){
  if(!value||typeof value!=='object')return null;
  const game=Object.fromEntries(FIELDS.filter(f=>Object.hasOwn(value,f)).map(f=>[f,structuredClone(value[f])]));
  return restore(game);
}
export function createSession(names,options={},random=Math.random,now=Date.now()){
  return {schemaVersion:1,id:crypto.randomUUID(),gameId:'arena',mode:'local',contentVersion:CONTENT_VERSION,createdAt:new Date(now).toISOString(),revision:0,game:createGame(names,random,options)};
}
export function validateSession(value){
  if(value?.schemaVersion!==1||value.contentVersion!==CONTENT_VERSION||value.gameId!=='arena'||value.mode!=='local'||typeof value.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(value.id)||!Number.isSafeInteger(value.revision)||value.revision<0||typeof value.createdAt!=='string'||!Number.isFinite(Date.parse(value.createdAt)))return null;
  const game=validatedGame(value.game);if(!game)return null;
  return {schemaVersion:1,id:value.id,gameId:'arena',mode:'local',contentVersion:CONTENT_VERSION,createdAt:value.createdAt,revision:value.revision,game};
}
export function readSession(storage){
  const text=storage.getItem(ACTIVE_KEY);if(text===null)return null;
  if(text.length>200_000)throw Error('A mentett kvíz túl nagy. Az eredetit megőriztük.');
  let value;try{value=JSON.parse(text);}catch{throw Error('A kvízmentés sérült. Az eredetit megőriztük.');}
  const session=validateSession(value);if(!session)throw Error('A kvízmentés verziója vagy tartalma nem támogatott. Az eredetit megőriztük.');
  return session;
}
export function writeSession(storage,session){
  const safe=validateSession(session);if(!safe)throw Error('A kvízállapot nem menthető.');
  // A névtelen szavazás egyéni választásai csak memóriában maradnak.
  if(safe.game.kind==='poll')return {saved:false,memoryOnly:true};
  const prior=readSession(storage);
  if(prior&&prior.id!==safe.id&&prior.game.phase!=='finished')throw Error('Másik befejezetlen kvíz vár folytatásra.');
  if(prior&&prior.id===safe.id&&prior.revision>safe.revision)throw Error('Ezt a partit egy másik ablakban már továbbvittétek.');
  safe.revision++;const text=JSON.stringify(safe);storage.setItem(ACTIVE_KEY,text);
  if(storage.getItem(ACTIVE_KEY)!==text)throw Error('Nem sikerült visszaellenőrizni a mentést.');
  session.revision=safe.revision;return {saved:true,memoryOnly:false};
}
export function archiveSession(storage,session){
  const safe=validateSession(session);if(!safe)throw Error('A kvízállapot nem archiválható.');
  if(safe.game.kind==='poll')return;
  const activeBefore=readSession(storage);
  if(activeBefore?.id===safe.id&&activeBefore.revision>safe.revision)throw Error('Ezt a partit egy másik ablakban már továbbvittétek.');
  const key='tarsasest.quiz.archive.v1.'+safe.id;
  const record=JSON.stringify({...safe,closed:true,completed:safe.game.phase==='finished'});
  const prior=storage.getItem(key);if(prior!==null&&prior!==record)throw Error('Eltérő archívum van ugyanahhoz a partihoz.');
  storage.setItem(key,record);if(storage.getItem(key)!==record)throw Error('A lezárt parti megőrzése nem sikerült.');
  const active=readSession(storage);if(active?.id===safe.id&&active.revision===safe.revision)storage.removeItem(ACTIVE_KEY);
}
export function importSession(storage,key,index){
  if(!/^tarsasest\.import\.v1\.[a-f0-9]{64}$/.test(key)||!Number.isInteger(index)||index<0)throw Error('Ismeretlen átvételi csomag.');
  const raw=storage.getItem(key);if(!raw||raw.length>2_000_000)throw Error('Az átvételi csomag nem olvasható.');
  let doc;try{doc=JSON.parse(raw);}catch{throw Error('Az átvételi csomag sérült.');}
  const record=doc?.schemaVersion===1&&Array.isArray(doc.records)?doc.records[index]:null;
  if(!record||!/^tarsas\.quiz\.local\.v1(?:\.topic\.[^\u0000-\u001f]{1,200})?$/.test(record.key))throw Error('Ez nem folytatható kvízmentés.');
  const game=validatedGame(record.payload);if(!game)throw Error('A kvízmentés nem támogatott.');
  return {schemaVersion:1,id:crypto.randomUUID(),gameId:'arena',mode:'local',contentVersion:CONTENT_VERSION,createdAt:new Date().toISOString(),revision:0,game};
}
