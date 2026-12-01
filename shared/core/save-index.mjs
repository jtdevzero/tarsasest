const safeGame=g=>g&&[1,2,3].includes(g.version)&&Array.isArray(g.players)&&g.players.length>0&&g.players.length<=12&&g.players.every(n=>typeof n==='string'&&n.length<=24)&&Array.isArray(g.order)&&g.order.length<=96&&Number.isInteger(g.turn)&&g.turn>=0&&g.turn<g.order.length&&['ready','question','reveal','finished'].includes(g.phase);
export function activeQuizSummary(storage){
  try{const text=storage.getItem('tarsasest.quiz.run.v1');if(!text||text.length>200_000)return null;const doc=JSON.parse(text);if(doc.schemaVersion!==1||!safeGame(doc.game)||doc.game.phase==='finished')return null;return {players:doc.game.players.slice(),turn:doc.game.turn,total:doc.game.order.length};}catch{return null;}
}
export function importedQuizSummaries(storage){
  const result=[];
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);if(!/^tarsasest\.import\.v1\.[a-f0-9]{64}$/.test(key||''))continue;
    try{const raw=storage.getItem(key);if(!raw||raw.length>2_000_000)continue;const doc=JSON.parse(raw);if(doc?.schemaVersion!==1||!Array.isArray(doc.records)||doc.records.length>100)continue;
      doc.records.forEach((record,index)=>{if(!/^tarsas\.quiz\.local\.v1(?:\.topic\.[^\u0000-\u001f]{1,200})?$/.test(record?.key||'')||!safeGame(record.payload))return;result.push({key,index,players:record.payload.players.slice(),turn:record.payload.turn,total:record.payload.order.length,version:record.payload.version,kind:record.payload.kind||'quiz'});});
    }catch{}
  }
  return result;
}
