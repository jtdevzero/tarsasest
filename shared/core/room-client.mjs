export const API_BASE='https://tarsasest-kozos-kviz.turcsi.chatgpt.site/api/';
export const ROOM_KEY='tarsasest.quiz.online.v1';
export const AVATARS=['🦊','🐼','🐻','🐰','🐧','🐸','🦄','🐉','🧙','🧚','🦁','🐙'];
export const AVATAR_NAMES=['Róka','Panda','Medve','Nyuszi','Pingvin','Béka','Unikornis','Sárkány','Varázsló','Tündér','Oroszlán','Polip'];
export function validSession(s){return !!(s?.schemaVersion===1&&s.endpoint===API_BASE&&/^[A-HJ-NP-Z2-9]{6}$/.test(s.code)&&/^[a-f0-9]{48}$/.test(s.token)&&(!s.hostToken||/^[a-f0-9]{48}$/.test(s.hostToken)));}
export function readRoom(storage){const raw=storage.getItem(ROOM_KEY);if(raw===null)return null;let s;try{if(raw.length>2000)throw Error();s=JSON.parse(raw);}catch{throw Error('A szobamentés sérült. Az eredetit megőriztük.');}if(!validSession(s))throw Error('A szobamentés verziója nem támogatott. Az eredetit megőriztük.');return sessionRecord(s);}
export function sessionRecord(s){return {schemaVersion:1,endpoint:API_BASE,code:s.code,token:s.token,...(s.hostToken?{hostToken:s.hostToken}:{})};}
export function saveRoom(storage,s){if(!validSession(s))throw Error('Érvénytelen szobabelépés.');const prior=readRoom(storage);if(prior&&prior.code!==s.code)throw Error('Egy másik szoba vár folytatásra.');const raw=JSON.stringify(sessionRecord(s));storage.setItem(ROOM_KEY,raw);if(storage.getItem(ROOM_KEY)!==raw)throw Error('A belépés mentését nem sikerült visszaellenőrizni.');}
export function forgetRoom(storage,s){const prior=readRoom(storage);if(prior?.code===s.code&&prior.token===s.token)storage.removeItem(ROOM_KEY);}
export function acceptRoom(previous,next){
 if(!next||!['lobby','question','reveal','finished'].includes(next.status)||!Array.isArray(next.players)||!Number.isInteger(next.round)||!Number.isFinite(next.serverTime))throw Error('A szobaszerver válasza nem értelmezhető.');
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(next.code)||!Number.isInteger(next.total)||next.total<1||next.round<0||next.round>=next.total&&!(next.status==='finished'&&next.round===next.total)||!Number.isFinite(next.deadline)||!Number.isFinite(next.durationMs)||!Number.isInteger(next.countAnswered)||next.countAnswered<0||next.players.length>24||next.players.some(p=>!p||typeof p.name!=='string'||p.name.length>24||!Number.isFinite(p.score)||p.score<0))throw Error('A szobaszerver válasza hiányos. A korábbi állapotot megőriztük.');
 if(['question','reveal'].includes(next.status)){const q=next.question;if(!q||typeof q.text!=='string'||typeof q.category!=='string'||!Array.isArray(q.options)||q.options.length!==4||q.options.some(a=>typeof a!=='string')||next.status==='question'&&Object.hasOwn(q,'correct')||next.status==='reveal'&&!next.vote&&(!Number.isInteger(q.correct)||q.correct<0||q.correct>3))throw Error('A kérdés formátuma nem támogatott. Próbálj újra kapcsolódni!');}
 if(previous?.code===next.code){const rank=s=>s.revision??s.round*4+({lobby:0,question:1,reveal:2,finished:3}[s.status]);if(rank(next)<rank(previous)||next.round===previous.round&&next.status===previous.status&&next.countAnswered<previous.countAnswered)return previous;}
 return next;
}
export function remainingMs(state,offset=0,now=Date.now()){return state?.deadline?Math.max(0,state.deadline-now-offset):0;}
export async function roomRequest(path,{session,body,signal,fetcher=fetch,timeoutMs=8000}={}){
 if(!/^(?:catalog|rooms|join|rooms\/[A-HJ-NP-Z2-9]{6}(?:\/(?:start|answer|reveal|next|close|deputy|transfer|takeover|rematch|again))?)$/.test(path))throw Error('Ismeretlen szobaművelet.');
 const controller=new AbortController(),abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();const timer=setTimeout(abort,timeoutMs);
 try{const response=await fetcher(new URL(path,API_BASE),{method:body?'POST':'GET',headers:{...(session?{authorization:'Bearer '+session.token,...(session.hostToken?{'x-host-token':session.hostToken}:{})}:{}),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:controller.signal,cache:'no-store',redirect:'error'});let result;try{result=await response.json();}catch{throw Error('A szobaszerver most nem értelmezhető választ adott.');}if(!response.ok){const error=Error(result.error||'A szobaszerver most nem válaszol.');error.status=response.status;error.canWait=result.canWait===true;throw error;}return result;}
 catch(error){if(controller.signal.aborted&&!signal?.aborted)throw Error('A szobaszerver nem válaszolt időben. Próbáld újra!');if(error instanceof TypeError)throw Error('Nem sikerült elérni a szobaszervert. Ellenőrizd az internetkapcsolatot!');throw error;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
