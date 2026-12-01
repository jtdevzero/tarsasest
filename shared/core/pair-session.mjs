const shuffle=(items,random)=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function createPairSession(kind,cards,{names=['Te','Párod'],length=5,level=3,excluded=[]}={},random=Math.random){
  if(!['closer','radar'].includes(kind)||!Array.isArray(cards)||!Array.isArray(names)||names.length!==2||names.some(n=>typeof n!=='string'||!n.trim()||n.length>24)||![5,10,20].includes(Number(length))||![1,2,3].includes(Number(level)))throw Error('Ellenőrizd a neveket és a kör beállításait.');
  if(!Array.isArray(excluded)||excluded.some(t=>typeof t!=='string')||cards.some(c=>!c||typeof c.text!=='string'||typeof c.id!=='string'||![1,2,3].includes(c.level)||kind==='radar'&&(!Array.isArray(c.options)||c.options.length!==2||c.options.some(o=>typeof o!=='string'))))throw Error('A kártyacsomag nem támogatott.');
  const pool=[...new Map(cards.filter(c=>c.level<=Number(level)&&!excluded.includes(c.text)).map(c=>[c.id,c])).values()];
  let deck;
  if(kind==='closer'){
    const levels=[1,2,3].map(l=>shuffle(pool.filter(c=>c.level===l),random)).filter(a=>a.length);
    const quotas=levels.map((_,i)=>Math.floor(Number(length)*(i+1)/levels.length)-Math.floor(Number(length)*i/levels.length));
    deck=levels.flatMap((a,i)=>a.slice(0,quotas[i]));
    for(const c of levels.flatMap((a,i)=>a.slice(quotas[i]))){if(deck.length>=Number(length))break;deck.push(c);}
    deck.sort((a,b)=>a.level-b.level);
  }else deck=shuffle(pool,random).slice(0,Number(length));
  return {kind,names:names.map(n=>n.trim()),deck,position:0,player:0,phase:deck.length?(kind==='closer'?'talk':'cover'):'empty',selected:null,answers:[[],[]],rows:[],done:0,skipped:0,coveredFrom:null};
}
export function openPair(s){if(s.phase!=='cover')return false;s.phase=s.coveredFrom||(s.kind==='closer'?'talk':'answer');s.coveredFrom=null;return true;}
export function coverPair(s){if(!['talk','answer','result'].includes(s.phase))return false;s.coveredFrom=s.phase;s.phase='cover';s.selected=null;return true;}
export function talkNext(s,pass=false){if(s.phase!=='talk'||s.kind!=='closer')return false;s.position++;if(pass)s.skipped++;else s.done++;if(s.position>=s.deck.length)s.phase='result';return true;}
export function selectPair(s,value){if(s.phase!=='answer'||s.kind!=='radar'||![0,1,-1].includes(value))return false;s.selected=value;return true;}
export function confirmPair(s){
  if(s.phase!=='answer'||s.kind!=='radar'||s.selected===null)return false;
  s.answers[s.player][s.position]=s.selected===-1?null:s.selected;s.selected=null;s.position++;
  if(s.position<s.deck.length)return true;
  if(s.player===0){s.player=1;s.position=0;s.phase='cover';return true;}
  s.rows=s.deck.flatMap((card,i)=>{const a=s.answers[0][i],b=s.answers[1][i];return a===null||b===null?[]:[{text:card.text,values:[card.options[a],card.options[b]],same:a===b}];});
  s.answers=[[],[]];s.phase='result';return true;
}
export function clearPair(s){s.answers=[[],[]];s.rows=[];s.deck=[];s.selected=null;s.coveredFrom=null;s.names=[];s.phase='closed';}
