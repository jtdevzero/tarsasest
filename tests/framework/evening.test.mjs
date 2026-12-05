import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quizDB} from '../support/quiz-db.mjs';
import {handle} from '../../tarsas/kozos-kviz/worker.js';
import {bankQuestion} from '../../tarsas/kozos-kviz/room-bank.mjs';

test('Háromfordulós est: helyettes, várólista, kávéházi pontozás és szobában maradó visszavágó', async () => {
  const db = quizDB();
  let time = Date.now();
  async function request(path, session, body) {
    const headers = session ? {authorization:'Bearer '+session.token} : {};
    const req = new Request('https://example.test/api/'+path, {
      method:body ? 'POST' : 'GET', headers, ...(body ? {body:JSON.stringify(body)} : {})
    });
    const response = await handle(req, {DB:db}, time++);
    const result = await response.json();
    assert.equal(response.status, 200, result.error);
    return result;
  }
  try {
    const creator = await request('rooms', null, {mode:'stage',hostRole:'display',source:'bank',kind:'quiz',name:'TV',evening:true,cafe:true,plan:[{kind:'picture'},{kind:'quiz',category:'Filmek'}]});
    const code = creator.code;
    const url = 'rooms/'+code;
    const guest = await request('join', null, {code,name:'Alma'});
    const player = (await request(url, guest)).you;
    const command = (name, session, body) => request(url+'/'+name, session, body);
    await command('deputy', creator, {target:player});
    assert.equal((await request(url, guest)).deputy, true);
    assert.equal((await command('takeover', guest, {})).host, true);
    assert.equal((await request(url, creator)).host, false);
    let late;
    for (let generation=0; generation<3; generation++) {
      const first = await command('start', guest, {generation});
      assert.equal(first.durationMs, 0);
      assert.equal(first.maxPoints, 1);
      if (generation===1) assert.ok(first.question.image);
      if (generation===2) assert.equal(first.question.category, 'Filmek');
      if (generation===0) {
        late = await request('join', null, {code,name:'Dió',wait:true});
        assert.equal((await request(url,late)).waiting, true);
      } else {
        const admitted=await request(url,late);
        assert.equal(admitted.players.length,2);
        assert.ok(admitted.players.some(p=>p.isYou&&p.name==='Dió'));
      }
      const spec=JSON.parse(db.sqlite.prepare('select question_order from rooms where code=?').get(code).question_order);
      for(const [round,ref] of spec.refs.entries()){
        time+=31000;
        await command('answer',guest,{round,generation,choice:bankQuestion(ref).correct});
        await command('reveal',guest,{round,generation});
        await command('next',guest,{round,generation});
      }
      const vote=await command('again',guest,{generation});
      assert.equal(vote.againCount,1);
      assert.equal(vote.players[0].score,8);
      assert.equal(vote.players[0].eveningScore,(generation+1)*8);
      const lobby=await command('rematch',guest,{generation,category:'Filmek'});
      assert.equal(lobby.code,code);
      assert.equal(lobby.players[0].score,0);
      assert.equal(lobby.status,'lobby');
      assert.equal(lobby.generation,generation+1);
    }
    const nextHost=(await request(url,late)).you;
    await command('transfer',guest,{generation:3,target:nextHost});
    assert.equal((await request(url,late)).host,true);
    assert.equal((await request(url,guest)).host,false);
  } finally { db.sqlite.close(); }
});
