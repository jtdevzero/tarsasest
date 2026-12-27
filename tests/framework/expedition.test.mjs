import test from 'node:test';
import assert from 'node:assert/strict';
import {path,landing,lengths,region} from '../../shared/runtime/expedition.mjs';
test('Az öt versenytáv mindhárom világa végigjárható',()=>{
 for(const end of lengths){
  const routes=new Set();
  for(const world of ['castle','space','island']){
   const points=path(world,end);
   assert.equal(points.length,end+1);
   points.forEach(([x,z],i)=>{
    assert(x>0&&x<100);if(i)assert(z>points[i-1][1]);
   });
   assert.notEqual(region(world,0),region(world,16));
   routes.add(JSON.stringify(points));
  }
  assert.equal(routes.size,3);
  for(let n=0;n<end;n++)for(let d=1;d<=6;d++){
   const step=landing(n,d,end,true,true);
   assert(step.success>n&&step.success<=end);
   assert(step.failure>=Math.floor(n/16)*16&&step.failure<=n);
  }
 }
});
test('Párbaj, csapda, rövidítés és bónusz',()=>{
 assert.equal(landing(4,4,72,true,false).kind,'Párbaj');
 assert.equal(landing(8,3,72,true,false).failure,6);
 assert.equal(landing(12,2,72,true,false).success,17);
 assert.equal(landing(0,4,72,true,false).success,6);
 assert.equal(landing(0,4,72,false,false).success,4);
 assert.equal(landing(70,5,72,true,true).success,72);
});
