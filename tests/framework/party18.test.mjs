import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanNames,draw,nextPlayer,decks} from '../../tarsas/party18/game.mjs';

test('18+ prompt decks are substantial and distinct',()=>{
 for(const key of ['truth','dare','know']){
  assert.ok(decks[key].length>=25,key);
  assert.equal(new Set(decks[key]).size,decks[key].length,key);
  assert.ok(decks[key].every(card=>typeof card==='string'&&card.length>20),key);
 }
});

test('draw cycles through every card before repeating',()=>{
 const deck=['a','b','c'];
 const a=draw(deck,[],()=>0);
 const b=draw(deck,a.used,()=>0);
 const c=draw(deck,b.used,()=>0);
 const again=draw(deck,c.used,()=>0);
 assert.deepEqual([a.card,b.card,c.card,again.card],['a','b','c','a']);
 assert.deepEqual(again.used,[0]);
});

test('player names are trimmed, deduplicated and bounded',()=>{
 assert.deepEqual(cleanNames('  Réka, Dani, Réka, , Márton '),['Réka','Dani','Márton']);
 assert.equal(cleanNames(['x'.repeat(40)])[0].length,24);
 assert.equal(cleanNames(Array.from({length:30},(_,i)=>'Játékos '+i)).length,30);
});

test('player rotation wraps around the table',()=>{
 assert.equal(nextPlayer(['Réka','Dani','Márton'],0),1);
 assert.equal(nextPlayer(['Réka','Dani','Márton'],2),0);
 assert.throws(()=>nextPlayer(['Réka'],0));
});
