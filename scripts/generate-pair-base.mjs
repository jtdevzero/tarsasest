// A megőrzött, ellenőrzött alapcsomag determinisztikus kinyerése. Nincs felhasználói adat.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const source=readFileSync(new URL('../paros/data.js',import.meta.url));
const context={window:{}};vm.createContext(context);vm.runInContext(source.toString(),context,{timeout:1000});
const data={schemaVersion:1,sourceSha256:createHash('sha256').update(source).digest('hex')};
for(const kind of ['closer','radar'])data[kind]=Array.from(context.window.PAIR_DATA[kind],raw=>{
 const text=typeof raw==='string'?raw:Array.isArray(raw)?raw[0]:raw.t;
 const id=kind+'-'+createHash('sha256').update(text).digest('hex').slice(0,20);
 return {id,text,level:raw.lvl||1,...(kind==='radar'?{options:Array.from(raw).slice(1,3)}:{})};
});
writeFileSync(new URL('../shared/data/pair-base.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
console.log(`Páros alapcsomag: ${data.closer.length}+${data.radar.length} lap, forrás SHA-256 rögzítve.`);
