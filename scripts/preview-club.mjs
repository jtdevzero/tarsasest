// Local-only club preview. Frontend and quiz API share one origin and an in-memory database.
import http from 'node:http';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import worker from '../tarsas/kozos-kviz/worker.js';
import {quizDB} from '../tests/support/quiz-db.mjs';

import {createActivityAPI} from '../backends/activity-live/server.mjs';
import {openRooms} from '../backends/activity-live/store.mjs';
import {mkdirSync} from 'node:fs';
const directory=fileURLToPath(new URL('../.data/',import.meta.url));
mkdirSync(directory,{recursive:true,mode:0o700});
const rooms=openRooms(path.join(directory,'activity.sqlite'));
const activity=createActivityAPI({rooms});
const cleanup=()=>rooms.expire(Date.now());
cleanup();
setInterval(cleanup,60000).unref();
const root=fileURLToPath(new URL('../dist/',import.meta.url));
await readFile(path.join(root,'index.html'));
const database=quizDB();
const port=Number(process.env.CLUB_PREVIEW_PORT || 3101);
const bindHost=process.env.CLUB_PREVIEW_HOST || '127.0.0.1';
const origin='http://127.0.0.1:'+port;
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml',
  '.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer(async (req,res)=>{
  try {
    const url=new URL(req.url,origin);
    if(url.pathname.startsWith('/api/')){
      const request=new Request(url,{method:req.method,headers:req.headers,
        ...(req.method==='POST'?{body:req,duplex:'half'}:{})});
      const response=url.pathname.startsWith('/api/activity/') ? await activity(request) : await worker.fetch(request,{DB:database});
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    if(url.pathname==='/'||url.pathname==='/club'){
      res.writeHead(302,{location:'/club/'}).end();
      return;
    }
    if(req.method!=='GET'||!url.pathname.startsWith('/club/')){
      res.writeHead(404).end();
      return;
    }
    const route=decodeURIComponent(url.pathname.slice('/club/'.length));
    const file=path.resolve(root,route+(url.pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root)){res.writeHead(404).end();return;}
    let data=await readFile(file);
    if(route==='shared/core/room-client.mjs'){
      data=data.toString().replace("export const API_BASE='https://tarsasest-kozos-kviz.turcsanyijozsef1002.workers.dev/api/';","export const API_BASE=new URL('/api/',location.origin).href;");
    }
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
    res.end(data);
  } catch(error) {
    res.writeHead(error.code==='ENOENT'?404:500).end();
  }
});
server.listen(port,bindHost,()=>console.log('Helyi klub és ideiglenes kvízszobák: '+origin+'/club/'));
