import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {sharedBirdVisual,BIRD_MORPHS} from './bird-shared-visual.js';
import {BIRD_PROFILES} from './bird-natural-history.js?v=0.61.12';
import {SPECIES,getBirdingProgress,recordSighting} from './birding.js?v=0.61.12';
import {makeBird} from './bird-encounters.js';
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});
const bytes=fs.readFileSync(new URL('./Vila_Santa_Cruz_Aves_Unificadas.glb',import.meta.url));
const src=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const sourceMeshes=[];src.scene.traverse(o=>{if(o.isSkinnedMesh)sourceMeshes.push(o)});
const fakeMaterials=new Map();
const loadPalette=async(base,key)=>{if(!fakeMaterials.has(key))fakeMaterials.set(key,base.clone());return fakeMaterials.get(key)};
const loader={load:async()=>src,loadPalette};
const ids=Object.keys(BIRD_MORPHS);
const inspect=(art)=>{
 art.model.updateMatrixWorld(true);art.mesh.skeleton.update();
 const box=new T.Box3().setFromObject(art.model,true);
 return box
};
test('20 aves: cada espécie do catálogo mapeada para a única malha otimizada',()=>{
 assert.equal(ids.length,20);
 assert.deepEqual([...ids].sort(),Object.keys(BIRD_PROFILES).sort());
 assert.deepEqual([...ids].sort(),SPECIES.filter(s=>s.kind==='bird').map(s=>s.id).sort());
 assert.equal(sourceMeshes.length,1);const mesh=sourceMeshes[0];
 assert.equal(mesh.geometry.index.count/3,9232);
 assert.equal(mesh.geometry.attributes.position.count,5646);
 assert.equal(Object.keys(mesh.morphTargetDictionary).length,22);
 assert.equal(mesh.skeleton.bones.length,7);
 assert.equal(src.animations.length,4);
 for(const [id,shape] of Object.entries(BIRD_MORPHS)){
  if(shape!=='Canario')assert.ok(mesh.morphTargetDictionary[shape]!==undefined,id);
  assert.ok(fs.existsSync(new URL('./bird-palettes/Paleta_'+shape+'.webp',import.meta.url)),id)
 }
 assert.ok(fs.existsSync(new URL('./bird-palettes/Paleta_UrutauDia.webp',import.meta.url)));
});
test('Instâncias compartilham geometria e textura, mas não poses e morph weights',async()=>{
 const roots=ids.map(()=>new T.Group()),arts=ids.map((id,i)=>sharedBirdVisual(roots[i],id,loader));
 await Promise.all(arts.map(a=>a.request()));
 assert.ok(arts.every(a=>a.model&&a.mesh));
 assert.equal(new Set(arts.map(a=>a.mesh.geometry)).size,1);
 assert.equal(new Set(arts.map(a=>a.mesh.skeleton)).size,20);
 assert.equal(new Set(arts.map(a=>a.mesh.morphTargetInfluences)).size,20);
 for(let i=0;i<arts.length;i++){
  const a=arts[i],id=ids[i],behavior=BIRD_PROFILES[id].behavior;
  a.update(1,false,true,behavior);
  const m=a.mesh.morphTargetDictionary,w=a.mesh.morphTargetInfluences;
  const shape=BIRD_MORPHS[id]; if(shape!=='Canario')assert.equal(w[m[shape]],1,id);
  assert.equal(w[m.Asas_Abertas],0,id);
  const still=inspect(a);assert.ok([still.min.x,still.min.y,still.min.z,still.max.x,still.max.y,still.max.z].every(Number.isFinite),id);
  assert.ok(still.getSize(new T.Vector3()).length()<3,id);
  let wingSpan=0;for(let t=1.05;t<1.8;t+=.05){a.update(t,true,true,behavior);const b=inspect(a);wingSpan=Math.max(wingSpan,b.getSize(new T.Vector3()).x);assert.ok(b.getSize(new T.Vector3()).length()<2.2,id+' voo deformado')}
  const fly=inspect(a);
  assert.ok(wingSpan>still.getSize(new T.Vector3()).x*.9,id+' asas recolhidas');
  assert.ok(w[m.Asas_Abertas]>.5,id);
  for(let t=1.8;t<2.5;t+=.05)a.update(t,false,true,behavior);
  assert.ok(w[m.Asas_Abertas]<.001,id);
  console.log(id,'height',still.getSize(new T.Vector3()).y.toFixed(2),'wings',wingSpan.toFixed(2));
 }
 const urutau=arts[ids.indexOf('urutau')],owl=arts[ids.indexOf('coruja')],m=urutau.mesh.morphTargetDictionary;
 urutau.update(3,false,false,'camouflage');assert.equal(urutau.mesh.morphTargetInfluences[m.Urutau_Fechado],1);assert.equal(urutau.mesh.material,fakeMaterials.get('UrutauDia'));
 urutau.update(4,false,true,'camouflage');assert.equal(urutau.mesh.morphTargetInfluences[m.Urutau_Fechado],0);assert.equal(urutau.mesh.material,fakeMaterials.get('Urutau'));
 assert.equal(owl.mesh.morphTargetInfluences[m.Urutau_Fechado],0);
 for(const a of arts)a.dispose();assert.ok(roots.every(r=>r.children.length===0));
});
test('Fallback preservado durante falha ou descarte; todos os encontros usam asset comum',async()=>{
 const root=new T.Group(),old=new T.Group();root.add(old);
 const fail=sharedBirdVisual(root,'canario',{load:()=>Promise.reject(Error('offline')),loadPalette});await fail.request();assert.equal(root.children[0],old);
 const delayed=sharedBirdVisual(root,'canario',loader);const promise=delayed.request();delayed.dispose();await promise;assert.equal(root.children[0],old);
 for(const id of ids){const b=makeBird(BIRD_PROFILES[id],id);assert.ok(b.sharedArt,id);b.dispose()}
});
test('Novas aves acrescentadas sem apagar registros das 16 anteriores',()=>{
 const state={year:1,season:0,day:2,minutes:800,region:'farm'};
 recordSighting(state,{speciesId:'urutau',id:'old',score:90});
 recordSighting(state,{speciesId:'tucano',id:'new',score:60});
 const p=getBirdingProgress(state);assert.equal(p.birdsTotal,20);assert.equal(p.birdsRegistered,2);
 assert.equal(state.birding.records.urutau.bestScore,90);
});
