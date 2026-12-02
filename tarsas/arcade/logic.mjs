export function scoreReaction(ms, falseStart=false){if(falseStart||!Number.isFinite(ms)||ms<0)return 0;return Math.max(0,Math.min(100,Math.round(100-(ms-180)/7)));}
export function scoreTargets(hits, ms){if(!Number.isInteger(hits)||hits<0||hits>10||!Number.isFinite(ms)||ms<0)return 0;return hits===10?Math.max(15,Math.round(100-ms/400)):hits*5;}
export function scoreMemory(level){return Math.max(0,Math.min(100,Math.floor(level)*20));}
export function generateSequence(length,rng=Math.random){return Array.from({length},()=>Math.max(0,Math.min(3,Math.floor(rng()*4))));}
export function rankResults(results){const totals=results.map((r,i)=>({name:r.name,total:r.scores.reduce((a,b)=>a+b,0),index:i}));return totals.sort((a,b)=>b.total-a.total||a.index-b.index);}
export function scoreBasketShot(power,target){if(!Number.isFinite(power)||!Number.isFinite(target)||power<0||power>100||target<0||target>100)return 0;const miss=Math.abs(power-target);return miss<=4?100:miss<=10?50:0;}
