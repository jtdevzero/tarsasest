import {createHash} from 'node:crypto';
import quiz from '../../tarsas/kozos-kviz/worker.js';
import {createActivityAPI} from './engine.mjs';

const allowed=new Set(['https://jtdevzero.github.io','http://localhost:3000','http://127.0.0.1:3000']);
const error=(status,message)=>Response.json({error:message},{status});
const changed=result=>(result.meta?.changes??result.changes)===1;

// Optimistic lock includes drawing updates, independently of the turn revision.
async function activity(request,db,path){
 const now=Date.now();
 if(path==='/api/activity/health'&&request.method==='GET'){
  await db.prepare('SELECT code FROM activity_live_v2 LIMIT 1').bind().first();
  return Response.json({activity:2});
 }
 const create=path==='/api/activity/rooms'&&request.method==='POST';
 const key=path.match(/^\/api\/activity\/rooms\/([A-HJ-NP-Z2-9]{6})(?:\/\w+)?$/)?.[1];
 if(!create&&!key)return error(404,'Ismeretlen szoba.');
 if(request.method==='POST'){
  const size=Number(request.headers.get('content-length'));
  if(size>24000||(!size&&(await request.clone().text()).length>24000))return error(413,'Túl nagy kérés.');
  const ip=createHash('sha256').update((request.headers.get('cf-connecting-ip')||'local')+':'+Math.floor(now/60000)).digest('hex').slice(0,20);
  const bucket='activity:'+(create?'new:':'play:')+ip+':'+Math.floor(now/60000);
  const limit=await db.prepare('INSERT INTO quiz_api_limits(bucket,hits,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket,now+120000).first();
  if(limit.hits>(create?12:600))return error(429,'Túl sok kérés. Próbáld később.');
 }
 if(create){
  await db.prepare('DELETE FROM activity_live_v2 WHERE expires<=?').bind(now).run();
  await db.prepare('DELETE FROM quiz_api_limits WHERE expires_at<=? AND bucket LIKE ?').bind(now,'activity:%').run();
 }
 const row=key?await db.prepare('SELECT version,snapshot FROM activity_live_v2 WHERE code=? AND expires>?').bind(key,now).first():null;
 let pending;
 const rooms={size:create?(await db.prepare('SELECT COUNT(*) AS n FROM activity_live_v2').bind().first()).n:0,
  expire(){},has:()=>false,get:()=>row&&JSON.parse(row.snapshot),save:r=>{pending=r}};
 const response=await createActivityAPI({rooms,now:()=>now})(request);
 if(pending){
  const payload=JSON.stringify(pending);
  const result=create?
   await db.prepare('INSERT OR IGNORE INTO activity_live_v2(code,expires,version,snapshot) VALUES(?,?,0,?)').bind(pending.code,pending.expires,payload).run():
   await db.prepare('UPDATE activity_live_v2 SET snapshot=?,version=version+1 WHERE code=? AND version=? AND expires>?').bind(payload,key,row.version,now).run();
  if(!changed(result))return error(409,'A szoba változott. Frissítés után próbáld újra.');
 }
 return response;
}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url);
 if(!url.pathname.startsWith('/api/activity/'))return quiz.fetch(request,env,ctx);
 const origin=request.headers.get('origin');
 if(origin&&!allowed.has(origin)&&origin!==url.origin)return error(403,'Tiltott eredet.');
 const headers={'access-control-allow-origin':origin||url.origin,'vary':'Origin','cache-control':'private, no-store','access-control-allow-headers':'Content-Type, Authorization','access-control-allow-methods':'GET, POST, OPTIONS','access-control-max-age':'600','content-type':'application/json'};
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 try{
  const result=await activity(request,env.DB,url.pathname);
  return new Response(result.body,{status:result.status,headers});
 }catch{return new Response(JSON.stringify({error:'A szoba átmenetileg nem érhető el.'}),{status:503,headers})}
}};
