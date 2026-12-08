import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialFoxSave,ORIGINAL_SAVE_KEY as O,FOX_SAVE_KEY as F,FOX_FIRST_TRANSFER as M,FOX_PREVIOUS_SAVE as B} from './fox-save-transfer.js';
import {freshState,validSave} from './simulation.js';
const data=money=>JSON.stringify({...freshState(),money});
const mock=(pairs={})=>{const m=new Map(Object.entries(pairs));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('copy once, retain original, back up Fox, and continue writing independently',()=>{
 const s=mock({[O]:data(910),[F]:data(123)});
 assert.equal(initialFoxSave(s,validSave).data.money,910);
 assert.equal(s.getItem(B),data(123));
 assert.equal(s.getItem(O),data(910));
 assert.equal(s.getItem(M),'1');
 s.setItem(O,data(940));s.setItem(F,data(920));
 assert.deepEqual([initialFoxSave(s,validSave).data.money,initialFoxSave(s,validSave).copied],[920,false]);
});
test('invalid, missing and blocked original leave Fox intact',()=>{
 for(const o of [undefined,'{not json}',JSON.stringify({version:99})]){
  const s=mock({[O]:o,[F]:data(123)});assert.equal(initialFoxSave(s,validSave).data.money,123);assert.equal(s.getItem(M),null);assert.equal(s.getItem(B),null);
 }
 assert.equal(initialFoxSave({getItem(){throw Error('denied')}},validSave).data,null);
});
test('quota failure preserves both saves and leaves transfer retryable',()=>{
 const s=mock({[O]:data(910),[F]:data(123)});
 const set=s.setItem;s.setItem=(k,v)=>{if(k===F)throw Error('quota');set(k,v)};
 assert.equal(initialFoxSave(s,validSave).data.money,123);
 assert.equal(s.getItem(F),data(123));assert.equal(s.getItem(O),data(910));assert.equal(s.getItem(M),null);
});
