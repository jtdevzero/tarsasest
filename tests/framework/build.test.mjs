import test from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';import os from 'node:os';import path from 'node:path';
test('statikus többbelépős build három base pathon: régi útvonalak, scope és adatfájl megmarad',()=>{
 const dir=mkdtempSync(path.join(os.tmpdir(),'tarsasest-build-test-'));
 try{for(const base of ['/','/tarsasest/','/onismeret/']){
  const out=path.join(dir,base==='/'?'root':base.slice(1,-1));execFileSync('python3',['scripts/build.py','--base',base,'--out',out]);
  const info=JSON.parse(readFileSync(path.join(out,'.tarsasest-build.json')));
  assert.equal(info.base,base);
  for(const file of ['index.html','manifest.webmanifest','app.mjs','shared/data/games.json','tarsas/kozos-kviz/bank-browser.mjs','tarsas/index.html','paros/index.html','tarsas/kozos-kviz/helyi.html','tarsas/homlok/index.html','tarsas/quickfive/index.html','tarsas/arcade/index.html','tarsas/harry-potter/index.html'])assert.ok(existsSync(path.join(out,file)),file);
  assert.equal(existsSync(path.join(out,'backends')),false);assert.equal(existsSync(path.join(out,'node_modules')),false);
  const manifest=JSON.parse(readFileSync(path.join(out,'manifest.webmanifest')));assert.equal(new URL(manifest.start_url,'https://example.test'+base).pathname,base);for(const icon of manifest.icons)assert.ok(existsSync(path.join(out,icon.src)));
  const hp=readFileSync(path.join(out,'tarsas/harry-potter/index.html'),'utf8');const back=hp.match(/href="([^"]+)" class="back"/)[1];assert.equal(new URL(back,`https://example.test${base}tarsas/harry-potter/`).pathname,base+'tarsas/');
  const shell=readFileSync(path.join(out,'sw.js'),'utf8');assert.ok(shell.includes('tarsasest.shell.'));assert.ok(!shell.includes('self.skipWaiting('));const assets=JSON.parse(shell.split('const ASSETS=')[1].split(';\n')[0]);for(const asset of assets)assert.ok(existsSync(path.join(out,asset.split('?')[0])),asset);assert.ok(!assets.some(a=>a.startsWith('backends/')||a.startsWith('api/')||a.startsWith('.env')));
  const sw=readFileSync(path.join(out,'paros/sw.js'),'utf8');assert.ok(sw.includes('paros-v46'));assert.ok(!sw.includes('self.skipWaiting('));assert.ok(sw.includes('theme.css?v=46'));
 }}finally{rmSync(dir,{recursive:true,force:true});}
});
