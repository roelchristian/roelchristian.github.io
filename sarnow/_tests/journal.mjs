import assert from 'node:assert/strict';
import {journalCollection} from '../src/journal.js';
import {finds} from '../src/forestFinds.js';
import {previousFinds} from '../src/tourState.js';

const keys=new Map(),events=[];
const storage=()=>({
  getItem:k=>keys.get(k)??null,
  setItem(k,v){keys.set(k,v);events.push([k,v]);}
});
const [first,second,third]=finds;
const fresh=journalCollection(undefined,storage);
assert.equal(fresh.collection.count,0);
fresh.collection.visit(first,17,0);
assert.equal(events.length,0);
fresh.collection.visit(first,16,1);
fresh.collection.visit(first,5,2);
assert.equal(events.length,1);
assert.deepEqual(journalCollection(undefined,storage).collection.snapshot(),[first.id]);

// A different starting URL should still migrate valid legacy entries.
globalThis.sessionStorage={getItem:()=>JSON.stringify({url:'old',finds:[second.id,second.id,'unknown']})};
const next=journalCollection(previousFinds(),storage);
assert.equal(next.collection.count,2);
assert.equal(events.length,2);
sessionStorage.getItem=()=>'{';
assert.equal(previousFinds(),undefined);
sessionStorage.getItem=()=>{throw Error('blocked');};
assert.equal(previousFinds(),undefined);

// A stale tab records its own discovery before receiving the other event.
fresh.collection.visit(third,4,5);
next.receive(...events[2]);
fresh.receive(...events[1]);
fresh.receive(...events[1]);
fresh.receive('unrelated','1');
assert.equal(events.length,3);
for(const book of [fresh,next,journalCollection([],storage)]) {
  assert.equal(book.collection.count,3);
  assert.ok([first,second,third].every(book.collection.has));
}
for(const f of finds) next.collection.visit(f,1,10);
assert.equal(events.length,finds.length);
assert.equal(journalCollection(null,storage).collection.count,finds.length);

// Disabled storage or exhausted quota must not interrupt the walk.
for(const disabled of [()=>{throw Error('denied');},()=>({getItem:()=>null,setItem(){throw Error('quota');}})]) {
  const book=journalCollection([first.id],disabled);
  assert.equal(book.collection.visit(second,1,20).count,2);
  assert.equal(book.persistent,false);
}
console.log('Journal unlocks, migration, independent visits, simultaneous tabs and storage failures passed.');
