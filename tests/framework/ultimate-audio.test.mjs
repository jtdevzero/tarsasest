import test from 'node:test';
import assert from 'node:assert/strict';
import {playNotes} from '../../shared/runtime/ultimate.mjs';
import {festival,festivalDeck,rebusFilms} from '../../tarsas/kozos-kviz/festival.mjs';

test('mobile melody playback unlocks audio on the tap and requests iOS playback mode', async t=>{
  const previousWindow=globalThis.window;
  const previousNavigator=Object.getOwnPropertyDescriptor(globalThis,'navigator');
  const contexts=[];
  const audioSession={type:'ambient'};
  class FakeAudioContext {
    state='suspended';currentTime=1;destination={};oscillators=[];
    constructor(){contexts.push(this);}
    resume(){this.resumeCalled=true;return new Promise(resolve=>{this.finishResume=()=>{this.state='running';resolve();};});}
    createOscillator(){const oscillator={frequency:{},connect(){},start(at){this.startedAt=at;},stop(){}};this.oscillators.push(oscillator);return oscillator;}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  }
  t.after(()=>{
    if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;
    if(previousNavigator)Object.defineProperty(globalThis,'navigator',previousNavigator);
    else delete globalThis.navigator;
  });
  globalThis.window={webkitAudioContext:FakeAudioContext};
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{audioSession}});

  const playback=playNotes('CDE');
  assert.equal(contexts.length,1);
  assert.equal(contexts[0].resumeCalled,true);
  assert.equal(contexts[0].oscillators.length,3,'notes start before resume waits for a later task');
  assert.equal(audioSession.type,'playback');
  contexts[0].finishResume();
  await playback;
});

test('emoji rejtvény: híres magyar és nemzetközi filmcímek is bekerülnek a pakliba',()=>{
  const answers=rebusFilms.map(([,title])=>title);
  assert.match(festival.rebus[2],/1000 filmes/);
  assert.equal(rebusFilms.length,1000);
  assert.equal(new Set(rebusFilms.map(([,title])=>title)).size,1000);
  for(const title of ['Rocky','Lúdas Matyi','Coco','Mission: Impossible'])assert.ok(answers.includes(title),title);
});
