import test from 'node:test';
import assert from 'node:assert/strict';
import {currentEditorLook,snapshotDraft,applyDraft} from './interface.js';
import {normalizeLook,encodeLook,decodeLook} from '../personagens/character-look.mjs';
import {TEST_PLAYER} from '../personagens/interaction-pilot.mjs';
import {RESIDENTS,residentLook} from '../personagens/resident-catalog.mjs';
import {DEFAULT_PROFILE} from '../profile-rules.js';
for(const sex of ['female','male'])test('Jardineira original, sem alterações e confirmação '+sex,()=>{
 const profile={...DEFAULT_PROFILE,sex,braids:false},before=JSON.stringify(profile);
 const data=new Map(),s={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)};
 const seed=snapshotDraft(s,profile),v=currentEditorLook(profile);
 assert.equal(v.face,sex==='male'?'M':'F');assert.equal(v.outfit,'original');assert.equal(v.hat,'Invertido');
 assert.equal(applyDraft(s,profile,seed),false);
 assert.equal(JSON.stringify(profile),before);
 v.colors.pants='#245073';v.hair='braids';v.shape='Forte';
 s.setItem(TEST_PLAYER,JSON.stringify(encodeLook(v)));
 assert.equal(applyDraft(s,profile,seed),true);
 assert.deepEqual(currentEditorLook(JSON.parse(JSON.stringify(profile))),v);
 assert.equal(applyDraft(s,profile,snapshotDraft(s,profile)),false);
});
test('Preserva tintas e alternativas anteriores',()=>{
 const a=currentEditorLook({...DEFAULT_PROFILE,sex:'female',hairColor:'#ab4850',clothesColor:'#00aa00',braids:true});
 assert.equal(a.hair,'braids');assert.equal(a.colors.hair,'#ab4850');assert.equal(a.colors.pants,'#00aa00');
 for(const outfit of ['overalls','field','rain','safari','explorer','original']){
  const l=normalizeLook({outfit,accessory:'Binoculo',hat:'Gorro'});
  assert.equal(currentEditorLook({modularAvatar:encodeLook(l)}).outfit,outfit);
 }
 for(const r of RESIDENTS){const v=residentLook(r.id);assert.deepEqual(decodeLook(encodeLook(v)),v)}
});
