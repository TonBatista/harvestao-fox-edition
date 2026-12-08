import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {readCoopHen,borrowCoopHen,setCoopHenAssetForTest} from './coop-hen-asset.js?v=0.58.3';
import {colliderContains} from './scene-collisions.js?v=0.47';
import {animalStatus,feedAnimal} from './animal-care.js?v=0.56.0';
import {freshState} from './simulation.js?v=0.56.0';
import {buildCoop} from './region-coop.js';
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:String(t).length*8})},{get:(o,k)=>o[k]||(()=>{})});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
test('approved GLB has seven walking tracks, original texture and one-sided brown outlines',async()=>{
 const b=await readFile(new URL('./galinha-fox.glb',import.meta.url));
 const data=await readCoopHen(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),(bytes,mime)=>{
  assert.equal(mime,'image/png');assert.deepEqual([...bytes.slice(0,8)],[137,80,78,71,13,10,26,10]);return {width:900,height:900};
 });
 assert.equal(data.walk.tracks.length,7);
 assert.ok(data.walk.duration>1&&data.walk.duration<1.07);
 setCoopHenAssetForTest(data);
 const hen=borrowCoopHen(),root=hen.model.children[0];let outlines=0;
 hen.model.traverse(o=>{if(o.userData.originalName?.startsWith('Traço')){outlines++;assert.equal(o.castShadow,false);assert.equal(o.material.side,0)}});
 assert.equal(outlines,9);
 const neutral=root.scale.y;hen.mixer.setTime(.23);assert.notEqual(root.scale.y,neutral);
});
test('placed hens animate and scope of the coop preserves entry, eggs and independently fed pots',()=>{
 const saved=freshState(),r=buildCoop(saved);r.update(.016,1.2);
 assert.ok(Math.abs(r.root.getObjectByName('coop-hen-pipoca').scale.x-.90*.70)<1e-8);
 assert.equal(r.root.getObjectsByProperty('name','approved-hen-cartoon').length,3);
 assert.ok(r.portals.some(p=>p.to==='farm'));assert.ok(!r.colliders.some(c=>colliderContains(c,0,4.14,.23)));
 assert.equal(r.interactions.filter(i=>i.type==='eggs').length,3);
 assert.equal(r.interactions.filter(i=>i.type==='chickenSilo').length,1);
 const target=r.interactions.find(i=>i.type==='feed').data.animalId;
 saved.held='chickenFeed';assert.ok(feedAnimal(saved,target).changed);r.update(.016,2);
 for(const p of r.interactions.filter(i=>i.type==='feed')){
  const id=p.data.animalId,cone=r.root.getObjectByName('coop-grains-'+id).getObjectByName('coop-corn');
  assert.equal(cone.children[0].count,30);assert.equal(cone.visible,animalStatus(saved,id).fed);
 }
 r.dispose();const after=buildCoop(saved);after.update(.01,3);
 assert.ok(after.root.getObjectByName('approved-hen-cartoon'));
});
