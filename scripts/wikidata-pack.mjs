// Wikidata-alapú kérdéscsomag előállítása. Futtatás: node scripts/wikidata-pack.mjs [gyorsítótár-könyvtár]
// Forrás: query.wikidata.org (CC0). Minden kérdéshez az entitás és a tulajdonság azonosítója bekerül a provenance-fájlba.
import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),CACHE=process.argv[2]||path.join(ROOT,'.wikidata-cache');mkdirSync(CACHE,{recursive:true});
const HU='?s rdfs:label ?sL FILTER(lang(?sL)="hu") ?a rdfs:label ?aL FILTER(lang(?aL)="hu")';
const single=(p,extra='')=>`{SELECT ?s (COUNT(DISTINCT ?x) AS ?n) WHERE{?s wdt:${p} ?x ${extra}} GROUP BY ?s HAVING(?n=1)}`;
// kind: label = a válasz egy másik entitás neve; year = évszám; value = szöveges érték
const T=[
 {id:'capital',cat:'Földrajz',prop:'P36',q:s=>`${s} – mi a fővárosa?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q3624078;wdt:P36 ?a;wikibase:sitelinks ?sl. FILTER NOT EXISTS{?s wdt:P576 ?e} ${single('P36')} ${HU}}`,max:200},
 {id:'capital-of',cat:'Világjáró',prop:'P36',q:s=>`${s} – melyik ország fővárosa?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?a wdt:P31 wd:Q3624078;wdt:P36 ?s. ?s wikibase:sitelinks ?sl. FILTER NOT EXISTS{?a wdt:P576 ?e} ${HU}}`,max:200},
 {id:'currency',cat:'Világjáró',prop:'P38',q:s=>`${s} – mi a hivatalos pénzneme?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q3624078;wdt:P38 ?a;wikibase:sitelinks ?sl. FILTER NOT EXISTS{?s wdt:P576 ?e} ${single('P38')} ${HU}}`,max:140,shift:1},
 {id:'continent',cat:'Földrajz',prop:'P30',q:s=>`${s} – melyik kontinensen található?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q3624078;wdt:P30 ?a;wikibase:sitelinks ?sl. FILTER NOT EXISTS{?s wdt:P576 ?e} ${single('P30')} ${HU}}`,max:120,easy:true},
 {id:'tld',cat:'Technológia',prop:'P78',q:s=>`Melyik ország internetes végződése a ${s}?`,swap:true,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?a wdt:P31 wd:Q3624078;wdt:P78 ?s;wikibase:sitelinks ?sl. FILTER NOT EXISTS{?a wdt:P576 ?e} ?s rdfs:label ?sL FILTER(lang(?sL)="en") ?a rdfs:label ?aL FILTER(lang(?aL)="hu")}`,max:120,shift:1},
 {id:'us-capital',cat:'Világjáró',prop:'P36',q:s=>`${s} (USA) – mi a tagállam fővárosa?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q35657;wdt:P36 ?a;wikibase:sitelinks ?sl. ${HU}}`,max:50,shift:2},
 {id:'symbol',cat:'Kémia',prop:'P246',kind:'value',q:s=>`${s} – mi a vegyjele?`,sparql:`SELECT ?s ?sL ?aL ?sl WHERE{?s wdt:P31 wd:Q11344;wdt:P246 ?aL;wikibase:sitelinks ?sl. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")}`,max:118},
 {id:'symbol-of',cat:'Kémia',prop:'P246',q:s=>`Melyik elem vegyjele: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?a wdt:P31 wd:Q11344;wdt:P246 ?sL;wikibase:sitelinks ?sl. BIND(?a AS ?s) ?a rdfs:label ?aL FILTER(lang(?aL)="hu")}`,max:118},
 {id:'atomic',cat:'Kémia',prop:'P1086',kind:'number',q:s=>`${s} – mi a rendszáma?`,sparql:`SELECT ?s ?sL ?aL ?sl WHERE{?s wdt:P31 wd:Q11344;wdt:P1086 ?aL;wikibase:sitelinks ?sl. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")}`,max:118,shift:1},
 {id:'director',cat:'Filmek',prop:'P57',q:s=>`Ki rendezte ezt a filmet: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q11424;wikibase:sitelinks ?sl. FILTER(?sl>=60) ?s wdt:P57 ?a. ${single('P57','. ?s wdt:P31 wd:Q11424; wikibase:sitelinks ?k FILTER(?k>=60)')} ${HU}}`,max:320},
 {id:'film-year',cat:'Filmek',prop:'P577',kind:'year',q:s=>`Melyik évben mutatták be ezt a filmet: ${s}?`,sparql:`SELECT ?s ?sL (MIN(YEAR(?d)) AS ?aL) ?sl WHERE{?s wdt:P31 wd:Q11424;wikibase:sitelinks ?sl. FILTER(?sl>=75) ?s wdt:P577 ?d. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")} GROUP BY ?s ?sL ?sl`,max:220,shift:1},
 {id:'series-year',cat:'Sorozatok',prop:'P580',kind:'year',q:s=>`Melyik évben indult ez a sorozat: ${s}?`,sparql:`SELECT ?s ?sL (MIN(YEAR(?d)) AS ?aL) ?sl WHERE{?s wdt:P31 wd:Q5398426;wikibase:sitelinks ?sl. FILTER(?sl>=50) ?s wdt:P580 ?d. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")} GROUP BY ?s ?sL ?sl`,max:200,shift:1},
 {id:'author',cat:'Kultúra',prop:'P50',q:s=>`Ki írta ezt a művet: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q7725634;wikibase:sitelinks ?sl. FILTER(?sl>=45) ?s wdt:P50 ?a. ${HU}}`,max:300,one:true},
 {id:'author2',cat:'Kultúra',prop:'P50',q:s=>`Ki írta ezt a művet: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q47461344;wikibase:sitelinks ?sl. FILTER(?sl>=50) ?s wdt:P50 ?a. ${HU}}`,max:200,one:true},
 {id:'hu-author',cat:'Magyar irodalom',prop:'P50',q:s=>`Ki írta ezt a művet: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P50 ?a;wikibase:sitelinks ?sl. ?a wdt:P27 wd:Q28;wdt:P106 ?o. VALUES ?o{wd:Q36180 wd:Q49757 wd:Q6625963 wd:Q214917} FILTER(?sl>=4) ${HU}}`,max:220,one:true},
 {id:'painter',cat:'Kultúra',prop:'P170',q:s=>`Ki festette ezt a képet: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q3305213;wikibase:sitelinks ?sl. FILTER(?sl>=22) ?s wdt:P170 ?a. ${HU}}`,max:160,one:true,shift:1},
 {id:'opera',cat:'Zene',prop:'P86',q:s=>`Ki szerezte ezt az operát: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q1344;wikibase:sitelinks ?sl. FILTER(?sl>=20) ?s wdt:P86 ?a. ${HU}}`,max:140,one:true,shift:1},
 {id:'band-country',cat:'Zene',prop:'P495',q:s=>`Melyik országból származik ez az együttes: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{VALUES ?t{wd:Q215380 wd:Q5741069} ?s wdt:P31 ?t;wikibase:sitelinks ?sl. FILTER(?sl>=55) ?s wdt:P495 ?a. ${HU}}`,max:260,one:true},
 {id:'battle-year',cat:'Történelem',prop:'P585',kind:'year',q:s=>`Melyik évben történt: ${s}?`,sparql:`SELECT ?s ?sL (MIN(YEAR(?d)) AS ?aL) ?sl WHERE{?s wdt:P31 wd:Q178561;wikibase:sitelinks ?sl. FILTER(?sl>=42) ?s wdt:P585 ?d. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")} GROUP BY ?s ?sL ?sl`,max:240,shift:1},
 {id:'war-start',cat:'Történelem',prop:'P580',kind:'year',q:s=>`Melyik évben kezdődött: ${s}?`,sparql:`SELECT ?s ?sL (MIN(YEAR(?d)) AS ?aL) ?sl WHERE{?s wdt:P31 wd:Q198;wikibase:sitelinks ?sl. FILTER(?sl>=55) ?s wdt:P580 ?d. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")} GROUP BY ?s ?sL ?sl`,max:160,shift:1},
 {id:'nobel',cat:'Tudomány',prop:'P166',q:s=>`Milyen Nobel-díjat kapott: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{VALUES ?a{wd:Q38104 wd:Q44585 wd:Q80061 wd:Q37922 wd:Q35637 wd:Q47170} ?s wdt:P166 ?a;wdt:P31 wd:Q5;wikibase:sitelinks ?sl. FILTER(?sl>=70) ${HU}}`,max:150,one:true,fixed:true},
 {id:'moon',cat:'Világűr',prop:'P397',q:s=>`Melyik bolygó holdja: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{VALUES ?a{wd:Q111 wd:Q319 wd:Q193 wd:Q324 wd:Q332} ?s wdt:P397 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=30) ${HU}}`,max:80,fixed:true,shift:1},
 {id:'olympics',cat:'Sport',prop:'P276',q:s=>`Melyik városban rendezték: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{VALUES ?t{wd:Q159821 wd:Q82414} ?s wdt:P31 ?t;wikibase:sitelinks ?sl;wdt:P276 ?a. ?s wdt:P580 ?d FILTER(?d<"2026-01-01T00:00:00Z"^^xsd:dateTime) ${HU}}`,max:60,one:true},
 {id:'athlete-sport',cat:'Sport',prop:'P641',q:s=>`Melyik sportágban lett híres: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{VALUES ?o{wd:Q937857 wd:Q10833314 wd:Q3665646 wd:Q10349745 wd:Q10841764 wd:Q10843402 wd:Q11338576 wd:Q11513337 wd:Q2309784 wd:Q10873124 wd:Q11303721 wd:Q11774891 wd:Q12840545 wd:Q4144610 wd:Q13381572 wd:Q13219587 wd:Q15117302 wd:Q10871364 wd:Q19204627 wd:Q11607585 wd:Q17165321 wd:Q13381863 wd:Q17524364 wd:Q16004471 wd:Q13382519 wd:Q14089670 wd:Q12299841 wd:Q4009406 wd:Q13382460} ?s wdt:P106 ?o;wdt:P641 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=85) ${HU}}`,max:220,one:true},
 {id:'athlete-country',cat:'Sport',prop:'P27',q:s=>`Melyik ország sportolója: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{VALUES ?o{wd:Q937857 wd:Q10833314 wd:Q3665646 wd:Q10349745 wd:Q10841764 wd:Q10843402 wd:Q11338576 wd:Q11513337 wd:Q2309784 wd:Q10873124 wd:Q11303721 wd:Q11774891 wd:Q12840545 wd:Q4144610 wd:Q13381572 wd:Q13219587 wd:Q15117302 wd:Q10871364 wd:Q19204627 wd:Q11607585 wd:Q17165321 wd:Q13381863 wd:Q17524364 wd:Q16004471 wd:Q13382519 wd:Q14089670 wd:Q12299841 wd:Q4009406 wd:Q13382460} ?s wdt:P106 ?o;wdt:P27 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=85) ?a wdt:P31 wd:Q3624078. FILTER NOT EXISTS{?a wdt:P576 ?e} ${HU}}`,max:220,one:true},
 {id:'club-country',cat:'Sport',prop:'P17',q:s=>`Melyik ország labdarúgóklubja: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q476028;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=62) ${HU}}`,max:200,one:true},
 {id:'city-country',cat:'Világjáró',prop:'P17',q:s=>`${s} – melyik országban található ez a város?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q1549591;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=85) FILTER NOT EXISTS{?x wdt:P36 ?s. ?x wdt:P31 wd:Q3624078} ${HU}}`,max:260,one:true},
 {id:'unesco',cat:'Világjáró',prop:'P17',q:s=>`Melyik országban található ez a világörökségi helyszín: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P1435 wd:Q9259;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=65) ${HU}}`,max:240,one:true,shift:1},
 {id:'mountain',cat:'Természet',prop:'P17',q:s=>`Melyik országban található ez a hegy: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q8502;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=60) ${HU}}`,max:160,one:true,shift:1},
 {id:'hu-town',cat:'Magyarország',prop:'P131',q:s=>`Melyik vármegyében található: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P17 wd:Q28;wdt:P31/wdt:P279* wd:Q13218690;wikibase:sitelinks ?sl;wdt:P131+ ?a. ?a wdt:P31 wd:Q188604. FILTER(?sl>=18) ${HU}}`,max:260,one:true},
 {id:'game-dev',cat:'Videójátékok',prop:'P178',q:s=>`Melyik stúdió fejlesztette ezt a játékot: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q7889;wikibase:sitelinks ?sl. FILTER(?sl>=45) ?s wdt:P178 ?a. ?s rdfs:label ?sL FILTER(lang(?sL)="hu") ?a rdfs:label ?aL FILTER(lang(?aL)="en")}`,max:200,one:true,shift:1},
 {id:'game-year',cat:'Videójátékok',prop:'P577',kind:'year',q:s=>`Melyik évben jelent meg ez a játék: ${s}?`,sparql:`SELECT ?s ?sL (MIN(YEAR(?d)) AS ?aL) ?sl WHERE{?s wdt:P31 wd:Q7889;wikibase:sitelinks ?sl. FILTER(?sl>=50) ?s wdt:P577 ?d. ?s rdfs:label ?sL FILTER(lang(?sL)="hu")} GROUP BY ?s ?sL ?sl`,max:160,shift:1},
 {id:'inventor',cat:'Tudomány',prop:'P61',q:s=>`Ki fedezte fel vagy találta fel: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P61 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=70) ?a wdt:P31 wd:Q5. FILTER NOT EXISTS{?s wdt:P625 ?c} FILTER NOT EXISTS{?s wdt:P30 ?c2} FILTER NOT EXISTS{?s wdt:P17 ?c3} ${single('P61','. ?s wikibase:sitelinks ?k FILTER(?k>=70)')} ${HU}}`,max:200,shift:1},
 {id:'dish',cat:'Gasztro',prop:'P495',q:s=>`Melyik ország konyhájából származik: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P279 wd:Q746549;wdt:P495 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=25) ${HU}}`,max:200,one:true},
 {id:'dish2',cat:'Gasztro',prop:'P495',q:s=>`Melyik ország konyhájából származik: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q746549;wdt:P495 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=25) ${HU}}`,max:200,one:true},
 {id:'cheese',cat:'Gasztro',prop:'P495',q:s=>`Melyik országból származik ez a sajt: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P279|wdt:P31 wd:Q10943;wdt:P495 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=18) ${HU}}`,max:120,one:true,shift:1},
 {id:'island',cat:'Természet',prop:'P17',q:s=>`Melyik országhoz tartozik ez a sziget: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q23442;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=65) ${HU}}`,max:200,one:true,shift:1},
 {id:'lake',cat:'Természet',prop:'P17',q:s=>`Melyik országban található ez a tó: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q23397;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=55) ${HU}}`,max:160,one:true,shift:1},
 {id:'dog',cat:'Állatvilág',prop:'P495',q:s=>`Melyik országból származik ez a kutyafajta: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q39367;wdt:P495 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=22) ${HU}}`,max:200,one:true,shift:1},
 {id:'car',cat:'Technológia',prop:'P17',q:s=>`Melyik ország autógyártója: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q786820;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=40) ${HU}}`,max:180,one:true},
 {id:'airline',cat:'Világjáró',prop:'P17',q:s=>`Melyik ország légitársasága: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q46970;wdt:P17 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=45) ${HU}}`,max:180,one:true,shift:1},
 {id:'language',cat:'Világjáró',prop:'P37',q:s=>`${s} – mi a hivatalos nyelve?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q3624078;wdt:P37 ?a;wikibase:sitelinks ?sl. FILTER NOT EXISTS{?s wdt:P576 ?e} ${single('P37')} ${HU}}`,max:140},
 {id:'proglang',cat:'Informatika',prop:'P287',q:s=>`Ki tervezte ezt a programozási nyelvet: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q9143;wdt:P287 ?a;wikibase:sitelinks ?sl. FILTER(?sl>=35) ?a wdt:P31 wd:Q5. ?s rdfs:label ?sL FILTER(lang(?sL)="en") ?a rdfs:label ?aL FILTER(lang(?aL)="hu")}`,max:100,one:true,shift:1},
 {id:'proglang-year',cat:'Informatika',prop:'P571',kind:'year',q:s=>`Melyik évben jelent meg ez a programozási nyelv: ${s}?`,sparql:`SELECT ?s ?sL (MIN(YEAR(?d)) AS ?aL) ?sl WHERE{?s wdt:P31 wd:Q9143;wikibase:sitelinks ?sl. FILTER(?sl>=45) ?s wdt:P571 ?d. ?s rdfs:label ?sL FILTER(lang(?sL)="en")} GROUP BY ?s ?sL ?sl`,max:80,shift:1},
 {id:'album',cat:'Zene',prop:'P175',q:s=>`Melyik előadó albuma: ${s}?`,sparql:`SELECT ?s ?sL ?a ?aL ?sl WHERE{?s wdt:P31 wd:Q482994;wikibase:sitelinks ?sl. FILTER(?sl>=42) ?s wdt:P175 ?a. ${HU}}`,max:260,one:true}
];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(t){const file=path.join(CACHE,t.id+'.json');if(existsSync(file))return JSON.parse(readFileSync(file,'utf8'));
 for(let attempt=0;attempt<3;attempt++){let body='';try{body=execFileSync('curl',['-s','-m','150','-G','https://query.wikidata.org/sparql','-H','Accept: application/sparql-results+json','-A','QuizPackBuilder/1.0','--data-urlencode','query='+t.sparql],{maxBuffer:256*1024*1024}).toString();const rows=JSON.parse(body).results.bindings.map(b=>({s:b.s?.value.split('/').pop(),sL:b.sL?.value,a:b.a?.value.split('/').pop()||null,aL:b.aL?.value,sl:Number(b.sl?.value||0)}));writeFileSync(file,JSON.stringify(rows));await sleep(1500);return rows;}catch(e){console.error(t.id,'hiba:',String(body).slice(0,120).replace(/\s+/g,' ')||e.message);await sleep(6000*(attempt+1));}}
 writeFileSync(file,'[]');return [];}
const bad=l=>!l||/^Q\d+$/.test(l)||l.length>58||l.length<2||/[()\[\]:]|https?:/.test(l);
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const hash=s=>createHash('sha1').update(s).digest('hex');
function rng(seed){let x=parseInt(hash(seed).slice(0,8),16)||1;return ()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};}
const out=[],prov=[],stats={};
for(const t of T){let rows=await run(t);
 const UKPARTS=new Set(['anglia','skocia','wales','eszak irorszag','szovjetunio','nemet birodalom','brit birodalom','roma']),DROP=new Set(['Q756617','Q29999']);
 rows=rows.map(r=>({...r,aL:t.id==='hu-town'?String(r.aL).replace(/ megye$/,' vármegye'):r.aL})).filter(r=>!bad(r.sL)&&!bad(String(r.aL))&&!DROP.has(r.s)&&!UKPARTS.has(norm(String(r.aL)))&&!/[.,;]$|,/.test(r.sL)&&!/,/.test(String(r.aL))&&!/^un[a-z]{4,}ium$/.test(r.sL)&&!/űrállomás|műhold|szonda|teleszkóp/i.test(r.sL));
 const PH=/^un[a-z]+ium$|^U[a-z]{2}$/;
 if(['symbol','symbol-of','atomic'].includes(t.id))rows=rows.filter(r=>!PH.test(r.sL)&&!PH.test(String(r.aL)));
 rows=rows.map(r=>({...r,aL:({'Ausztrália és Óceánia':'Óceánia','Kínai Köztársaság':'Tajvan','putunghua':'kínai'})[r.aL]||r.aL})).filter(r=>!/various|anonymous|ismeretlen|névtelen/i.test(String(r.aL)));
 if(/^dish|^cheese/.test(t.id))rows=rows.filter(r=>!/(?<!Egyesült )Királyság$|Birodalom|ókori|nemzetközi|konyha|Mezoamerika|^Korea$|Szovjetunió|Svábföld/.test(String(r.aL)));
 if(t.id==='hu-author')rows=rows.filter(r=>!/ von |Winsloe/.test(String(r.aL)));
 if(t.id==='car')rows=rows.filter(r=>!/Chrysler Automobiles|Stellantis/.test(r.sL));
 if(t.id==='atomic')rows=rows.filter(r=>Number(r.aL)<=118);if(t.id==='painter')rows=rows.filter(r=>r.sl>=35);
 if(t.kind==='year')rows=rows.filter(r=>!String(r.sL).includes(String(r.aL))&&!/\d{3,4}/.test(r.sL));
 // egy alanyhoz pontosan egy válasz
 const by=new Map();for(const r of rows){const k=r.s;by.set(k,[...(by.get(k)||[]),r]);}
 rows=[...by.values()].filter(g=>new Set(g.map(r=>String(r.aL))).size===1).map(g=>g[0]);
 // azonos nevű alany nem lehet két külön válasszal
 const names=new Map();for(const r of rows)names.set(norm(r.sL),(names.get(norm(r.sL))||0)+1);rows=rows.filter(r=>names.get(norm(r.sL))===1);
 if(t.kind!=='year'&&t.kind!=='number')rows=rows.filter(r=>{const a=norm(r.aL),s=norm(r.sL);return a&&s&&!s.includes(a)&&!a.includes(s);});
 rows.sort((x,y)=>y.sl-x.sl||x.s.localeCompare(y.s));
 // egy válasz legfeljebb a tételek 22%-át adhatja, hogy ne legyen kitalálható a leggyakoribb
 if(t.kind!=='year'&&t.kind!=='number'&&t.kind!=='value'){const cap=Math.max(4,Math.ceil(Math.min(rows.length,t.max)*(t.fixed?.4:.22))),used=new Map();rows=rows.filter(r=>{const k=String(r.aL),n=used.get(k)||0;if(n>=cap)return false;used.set(k,n+1);return true;});}
 rows=rows.slice(0,t.max);
 const answers=[...new Map(rows.map(r=>[norm(String(r.aL)),String(r.aL)])).values()],freq=new Map();for(const r of rows)freq.set(String(r.aL),(freq.get(String(r.aL))||0)+1);
 const popular=[...freq.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 let made=0;
 rows.forEach((r,i)=>{const rand=rng(t.id+r.s),correct=String(r.aL);let wrong=[];
  if(t.kind==='year'||t.kind==='number'){const v=Number(correct);if(!Number.isFinite(v))return;const span=t.kind==='number'?[1,2,3,4,5,6,8,10]:v<1000?[20,40,60,90,130,180]:v<1800?[5,12,25,40,60,90]:[1,2,3,4,5,7,9,12];const set=new Set();let guard=0;while(set.size<3&&guard++<60){const d=span[Math.floor(rand()*span.length)]*(rand()<.5?-1:1),c=v+d;if(c!==v&&c>0&&(t.kind==='number'?c<=118:c<=2025))set.add(c);}wrong=[...set].map(String);}
  else{const pool=(t.fixed?answers:popular.slice(0,Math.max(12,Math.ceil(popular.length*.6)))).filter(a=>norm(a)!==norm(correct));const set=new Set();let guard=0;while(set.size<3&&guard++<80&&pool.length>=3)set.add(pool[Math.floor(rand()*pool.length)]);wrong=[...set];}
  if(wrong.length!==3)return;const all=[correct,...wrong];if(new Set(all.map(norm)).size!==4)return;
  for(let k=all.length-1;k>0;k--){const j=Math.floor(rand()*(k+1));[all[k],all[j]]=[all[j],all[k]];}
  const third=i/rows.length,base=t.easy?1:third<.34?1:third<.68?2:3,difficulty=Math.min(3,base+(t.shift||0)-(t.shift===2?1:0));
  const raw=t.q(r.sL),text=raw[0].toLocaleUpperCase('hu')+raw.slice(1),id='w-'+hash(t.id+':'+r.s).slice(0,20);
  out.push({id,text,answers:all,correct:all.indexOf(correct),category:t.cat,kind:'quiz',audience:'family',difficulty,scenario:null});
  prov.push({id,template:t.id,entity:r.s,property:t.prop,...(r.a?{answerEntity:r.a}:{}),sitelinks:r.sl});made++;});
 stats[t.id]=made;console.error(t.id.padEnd(16),String(rows.length).padStart(4),'→',made);}
// szövegszintű ismétlődés kiszűrése
const seen=new Set(),final=out.filter(q=>{const k=norm(q.text);if(seen.has(k))return false;seen.add(k);return true;}),keep=new Set(final.map(q=>q.id));
const dir=path.join(ROOT,'tarsas/kozos-kviz/bank');
writeFileSync(path.join(dir,'wikidata.mjs'),'// Generált fájl: scripts/wikidata-pack.mjs. Forrás: Wikidata (CC0). Kézzel ne szerkeszd.\nexport const WIKIDATA='+JSON.stringify(final)+';\n');
writeFileSync(path.join(dir,'wikidata-provenance.json'),JSON.stringify({source:'https://www.wikidata.org',license:'CC0 1.0',endpoint:'https://query.wikidata.org/sparql',retrieved:process.env.WD_DATE||new Date().toISOString().slice(0,10),records:final.length,templates:stats,review:'Gépi előállítás Wikidata-állításokból; szúrópróbás ellenőrzés, nem tételes szerkesztői audit.',items:prov.filter(p=>keep.has(p.id))},null,1)+'\n');
const byCat={},byDiff={1:0,2:0,3:0};for(const q of final){byCat[q.category]=(byCat[q.category]||0)+1;byDiff[q.difficulty]++;}
console.error('összesen',final.length,byDiff,byCat);
