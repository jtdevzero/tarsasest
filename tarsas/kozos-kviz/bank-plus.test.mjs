import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {BANK,BY_ID,CATEGORIES,filterBank} from './bank-plus.mjs';import {BANK as BASE} from './bank.mjs?v=73';import {WIKIDATA} from './bank/wikidata.mjs';
const key=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
test('Wikidata bővítőcsomag: ép rekordok, egyedi azonosítók és szövegek, forrásjelölés minden tételhez',()=>{
 assert.ok(WIKIDATA.length>=3500);assert.equal(BANK.length,BASE.length+WIKIDATA.length);assert.ok(WIKIDATA.every(q=>BY_ID.get(q.id)===q));
 const base=new Set(BASE.map(q=>key(q.text))),seen=new Set(),prov=JSON.parse(fs.readFileSync(new URL('./bank/wikidata-provenance.json',import.meta.url),'utf8')),ids=new Set(prov.items.map(i=>i.id));
 assert.match(prov.license,/CC0/);assert.equal(prov.items.length,WIKIDATA.length);
 for(const q of WIKIDATA){assert.match(q.id,/^w-[0-9a-f]{20}$/);assert.ok(ids.has(q.id));assert.equal(q.kind,'quiz');assert.equal(q.audience,'family');assert.ok([1,2,3].includes(q.difficulty));assert.equal(q.answers.length,4);assert.equal(new Set(q.answers.map(key)).size,4);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4);assert.ok(q.answers.every(a=>typeof a==='string'&&a.trim()&&!/^Q\d+$/.test(a)));assert.ok(q.text.endsWith('?')&&!/Q\d{3,}/.test(q.text));const k=key(q.text);assert.ok(!seen.has(k)&&!base.has(k),q.text);seen.add(k);assert.ok(CATEGORIES.includes(q.category));}
});
test('Bővített szűrő: a nehéz készlet érdemben nő, a 18+ szavazások változatlanok',()=>{
 assert.equal(filterBank().length,4186+WIKIDATA.length);assert.ok(filterBank({difficulty:3}).length>=1500);assert.equal(filterBank({kind:'poll',adult:true}).length,814);assert.equal(filterBank({kind:'poll'}).length,0);
 for(const c of ['Kémia','Világjáró','Magyarország'])assert.ok(filterBank({category:c}).length>=200,c);
});
