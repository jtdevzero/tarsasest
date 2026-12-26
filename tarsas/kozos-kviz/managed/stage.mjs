import{readFileSync as read,writeFileSync as write,copyFileSync,mkdirSync,cpSync,statSync}from'node:fs';import{createHash}from'node:crypto';import path from'node:path';import{fileURLToPath}from'node:url';import{execFileSync}from'node:child_process';
const base=fileURLToPath(new URL('../',import.meta.url)),site=process.argv[2];if(!site||!path.isAbsolute(site))throw Error('Abszolút Sites-forrásútvonal kell.');
const m=JSON.parse(read(path.join(site,'.openai/hosting.json')));if(m.project_id!=='appgprj_6b0c142de9588191abe81a532f5c2af1'||m.d1!=='DB')throw Error('Nem a meglévő Site vagy DB-kötés.');
const put=(from,to)=>{mkdirSync(path.dirname(to),{recursive:true});copyFileSync(from,to)};
for(const f of ['worker.js','festival.mjs','film-pool.mjs','party.mjs','party-content.mjs','scoring.mjs','room-bank.mjs','bank.mjs','question-copy.mjs','pictures.mjs','questions.js','schema.sql','schema-deploy.sql','0001_avatars.sql','test.mjs','managed.test.mjs','managed/catalog.mjs','managed/legacy-packs.json','bank/questions.mjs','bank-plus.mjs','bank/wikidata.mjs'])put(path.join(base,f),path.join(site,'runtime',f));
// The isolated package has its own runtime root, independent of the Pages build.
for(const f of ['world5.mjs','packs5.mjs','adventure5.mjs'])put(path.join(base,'../../shared/runtime',f),path.join(site,'runtime',f));
const festivalFile=path.join(site,'runtime/festival.mjs');
write(festivalFile,read(festivalFile,'utf8').replaceAll("from '../../shared/runtime/","from './"));
for(const f of ['scoring.mjs','index.html','helyi.html','kerdesek.html','app.js','style.css','quiz-theme.css','play-screen.css','room-screen.css','local-app.mjs','local-logic.mjs','local-sessions.mjs','bank.mjs','bank-browser.mjs','question-copy.mjs','pictures.mjs','questions.js','bank/questions.mjs'])put(path.join(base,f),path.join(site,'public',f));
for(const f of ['theme.js','theme.css','signals.js'])put(path.join(base,'..',f),path.join(site,'public',f));
cpSync(path.join(base,'images'),path.join(site,'public/images'),{recursive:true});put(path.join(base,'../images/club-avatars-v2.webp'),path.join(site,'public/images/club-avatars-v2.webp'));
const clubBuild=process.argv[3];
let club=null;
if(clubBuild){
 if(!path.isAbsolute(clubBuild))throw Error('Abszolút klubbuild útvonal kell.');
 const info=JSON.parse(read(path.join(clubBuild,'.tarsasest-build.json')));
 if(info.generator!=='tarsasest-static-v1'||info.base!=='/club/')throw Error('Ellenőrzött /club/ build kell.');
 for(const [f,hash]of Object.entries(info.files)){
  if(f.startsWith('/')||f.split('/').includes('..')||f.startsWith('.')||/^(backends|node_modules|api)\//.test(f))throw Error('Tiltott klubbuild-útvonal.');
  const from=path.join(clubBuild,f);if(!statSync(from).isFile()||createHash('sha256').update(read(from)).digest('hex')!==hash)throw Error('Eltérő klubbuild-erőforrás.');
  put(from,path.join(site,'public/club',f));
 }
 club={base:'/club/',files:Object.keys(info.files).length,manifestSha256:createHash('sha256').update(read(path.join(clubBuild,'.tarsasest-build.json'))).digest('hex')};
}
const index=path.join(site,'public/index.html');write(index,read(index,'utf8').replace('href="../"',club?'href="/club/#arena"':'href="https://jtdevzero.github.io/onismeret/tarsas/"'));
put(path.join(base,'managed/bundle.mjs'),path.join(site,'scripts/build-managed.mjs'));put(path.join(base,'0002_api_limits.sql'),path.join(site,'drizzle/0002_api_limits.sql'));
const jf=path.join(site,'drizzle/meta/_journal.json'),j=JSON.parse(read(jf));if(!j.entries.some(e=>e.tag==='0002_api_limits')){j.entries.push({idx:2,version:'6',when:1795953602000,tag:'0002_api_limits',breakpoints:true});write(jf,JSON.stringify(j,null,2)+'\n')}
write(path.join(site,'package.json'),JSON.stringify({name:'tarsasest-managed-rooms',private:true,type:'module',scripts:{build:'node scripts/build-managed.mjs',test:'node --test runtime/test.mjs runtime/managed.test.mjs'}},null,2)+'\n');write(path.join(site,'.gitignore'),'dist/\nnode_modules/\n.env\n.env.*\n');
write(path.join(site,'runtime/provenance.json'),JSON.stringify({repository:'jtdevzero/tarsasest',commit:execFileSync('git',['rev-parse','HEAD'],{cwd:base,encoding:'utf8'}).trim(),legacySource:'4cfb9604e720a66e274012ef2cdcb2ade9b6f995',legacyRecords:5000,legacyPacks:368,...(club?{club}: {})},null,2)+'\n');console.log('Existing Site source staged; identity, DB binding and applied migrations preserved.');
