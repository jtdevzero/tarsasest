import {timeLimitMs} from './scoring.mjs';
import {BANK,BY_ID,CATEGORIES,categoryLabel,filterBank} from './bank-plus.mjs';
import {questionKey} from './question-copy.mjs?v=73';
const sample=max=>{const n=crypto.getRandomValues(new Uint32Array(1))[0];return n%max;};
export function bankQuestion(id){const q=BY_ID.get(id);if(!q)return null;return {q:q.text,a:q.answers,correct:q.correct,category:categoryLabel(q.category),adult:q.kind==='poll',image:q.image};}
export const COUNTS=[8,12,16,20];
const distinct=filter=>{const seen=new Set();let n=0;for(const q of filterBank(filter)){const k=questionKey(q);if(!seen.has(k)){seen.add(k);n++;}}return n;};
// Témánként [összes, könnyű, közepes, nehéz] külön kérdés; az üres kulcs a vegyes téma. A kliens ebből tiltja a ki nem tölthető választást.
function pools(){const out={};for(const category of ['',...CATEGORIES]){const row=['',1,2,3].map(difficulty=>distinct({kind:'quiz',category,difficulty,adult:false}));if(row[0])out[category]=row;}return out;}
export function bankRound(payload, hub=false){
 const kind=payload.kind||'quiz';
 if(!['quiz','poll','picture'].includes(kind))throw Error('Válassz érvényes játéktípust.');
 if(kind==='poll'&&payload.adultConfirmed!==true)throw Error('A 18+ szavazáshoz önkéntes nagykorú részvételt kell megerősíteni.');
 const category=kind==='picture'?'':String(payload.category||'');
 const difficulty=payload.difficulty===undefined||payload.difficulty===''?'':Number(payload.difficulty);
 if(category&&!CATEGORIES.includes(category))throw Error('Nincs ilyen kategória.');
 if(difficulty!==''&&![1,2,3].includes(difficulty))throw Error('Válassz érvényes nehézséget.');
 const seen=new Set(),pool=filterBank({kind,category,difficulty,adult:kind==='poll'}).filter(q=>{const k=questionKey(q);if(seen.has(k))return false;seen.add(k);return true;});
 // Választható hossz: 8, 12, 16 vagy 20 kérdés. A képes fordulóban nyolc portré van.
 const count=kind==='picture'?8:(hub?[10,20,30]:COUNTS).includes(Number(payload.count))?Number(payload.count):8;
 if(pool.length<count)throw Error(`Ehhez a szűréshez nincs ${count} különböző kérdés (csak ${pool.length}). Válassz rövidebb kvízt, másik témát vagy vegyes nehézséget.`);
 for(let i=pool.length-1;i>0;i--){const j=sample(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
 return {version:2,...(payload.timeLimit!==undefined?{scoring:'time1000',durationMs:timeLimitMs(payload.timeLimit)}:{}),source:'bank',kind,refs:pool.slice(0,count).map(q=>q.id),title:category||(kind==='poll'?'Társasági szavazás · 18+':kind==='picture'?'Képes: ki kicsoda?':'Vegyes tudáskvíz')};
}
export function bankCatalog(){return {records:BANK.length,quizRecords:BANK.filter(q=>q.kind==='quiz').length,distinctQuiz:new Set(BANK.filter(q=>q.kind==='quiz').map(questionKey)).size,pollRecords:BANK.filter(q=>q.kind==='poll').length,pictures:filterBank({kind:'picture'}).length,categories:CATEGORIES,categoriesByKind:Object.fromEntries(['quiz','poll'].map(kind=>[kind,[...new Set(BANK.filter(q=>q.kind===kind).map(q=>categoryLabel(q.category)))].sort((a,b)=>a.localeCompare(b,'hu'))])),difficulties:[1,2,3],counts:COUNTS,pools:pools()};}
