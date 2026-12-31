import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {horseVisual} from './animal-visuals.js';
import {HORSE_MANES,HORSE_COATS} from './horse-appearance.js';
const bytes=fs.readFileSync(new URL('./Canela08.glb',import.meta.url));
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:128,height:128,close(){}});
const src=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
test('Canela08 • cascos, curvas, paradas e variantes independentes',async()=>{
 const root=new T.Group(),head=new T.Group(),a={},av=horseVisual(root,head,async()=>src,()=>a);
 await av.request();assert.ok(av.model?.userData.canela04);
 const m=av.model.getObjectByName('Canela'),pos=m.geometry.attributes.position;
 let feet=[];for(let i=0;i<pos.count;i++)if(pos.getY(i)<.16)feet.push(i);
 const pt=new T.Vector3(),dt=1/30;
 let t=0;
 function update(pace){
  av.update(dt,t+=dt,null,{mounted:true,moving:!!pace,pace,turn:Math.sin(t)*.5},{air:0});
  root.updateMatrixWorld(true);
  let y=10;
  for(let i of feet)y=Math.min(y,m.getVertexPosition(i,pt).applyMatrix4(m.matrixWorld).y);
  return y;
 }
 for(let k of [0,1,2,3,2,1,0]){
  let lo=10,hi=-10;
  for(let n=0;n<48;n++){const y=update(k);lo=Math.min(y,lo);hi=Math.max(y,hi)}
  console.log('pace',k,lo,hi);assert.ok(lo>-.06&&hi<.06)
 }
 for(const mane of HORSE_MANES)for(const coat of HORSE_COATS){
  Object.assign(a,{mane:mane.id,coat:coat.id,body:'ponei',feet:'peludas'});
  assert.ok(Number.isFinite(update(1)));
  if(mane.morph)assert.equal(m.morphTargetInfluences[m.morphTargetDictionary[mane.morph]],1);
  for(const id of ['Ponei','Patas_felpudas'])assert.equal(m.morphTargetInfluences[m.morphTargetDictionary[id]],1)
 }
 assert.ok(av.model.userData.pace>0);assert.equal(head.reinAnchors.length,2);
 av.dispose()
});

import {selectHorseAppearance,horseAppearance,HORSE_HAIR_COLORS} from './horse-appearance.js';
globalThis.location={search:'?planta7'};
const {createHorseCart}=await import('./horse-cart.js');
const {economyState}=await import('./rural-economy.js');
const {terrainHeight}=await import('./valley-terrain.js');

test('Canela08 • frente, sela e rédeas na mesma pele, variações e volta à cauda natural',async()=>{
 const h={},head=new T.Group(),av=horseVisual(new T.Group(),head,async()=>src,()=>h.appearance);
 await av.request();
 const model=av.model,m=model.getObjectByName('Canela');
 const update=mounted=>av.update(1/60,1,null,{mounted},{air:0});
 update(false);
 const {position:p,_part:tag}=m.geometry.attributes;
 const bounds=id=>{let min=10,max=-10;for(let i=0;i<p.count;i++)if(tag.getX(i)===id){min=Math.min(min,p.getZ(i));max=Math.max(max,p.getZ(i))}return [min,max]};
 assert.ok(bounds(4)[1]>1,'freio deve estar à frente da sela');
 const total=m.geometry.drawRange.count;
 update(true);
 assert.ok(m.geometry.drawRange.count<total);
 assert.equal(m.skeleton.bones.length,38);
 assert.equal(model.getObjectsByProperty('isSkinnedMesh',true).length,1);
 for(const hair of HORSE_HAIR_COLORS)for(const tail of ['longa','curta','natural']){
  assert.ok(selectHorseAppearance(h,{hair:hair.id,tail}));
  update(true);
  const saved=JSON.parse(JSON.stringify(h.appearance));
  assert.equal(horseAppearance(saved).tail??'natural',tail);
  for(const k of ['longa','curta'])assert.equal(m.morphTargetInfluences[m.morphTargetDictionary['Cauda_'+k]],Number(tail===k));
 }
 update(false);assert.equal(m.geometry.drawRange.count,total);
 av.dispose();
});

test('Canela08 • inclinação do corpo e apoio no declive da vila em dois sentidos',async()=>{
 const state={player:{x:18,z:33}},h=economyState(state).horse;
 const scene=new T.Scene(),art=createHorseCart(scene,state);
 Object.assign(h,{owned:true,area:'village',x:18,z:33,cart:false});
 const av=art.canela;
 const original=GLTFLoader.prototype.loadAsync;
 try{GLTFLoader.prototype.loadAsync=async()=>src;await av.request()}finally{GLTFLoader.prototype.loadAsync=original}
 const m=av.model.getObjectByName('Canela'),v=new T.Vector3(),p=m.geometry.attributes.position;
 for(const angle of [0,Math.PI]){
  h.angle=angle;
  for(let i=0;i<100;i++){h.z=33+Math.cos(angle)*i*.01;art.update(1/60,h.area,true,true,i/60,false,null,{pace:1})}
  scene.updateMatrixWorld(true);
  let low=10;
  for(let j=0;j<p.count;j++)if(p.getY(j)<.02){m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld);low=Math.min(low,v.y-terrainHeight(h.area,v.x,v.z))}
  console.log('slope',angle,art.horse.rotation.x,low,h.z,art.root.position.y,art.horse.position.y,av.model.userData.seatLift);
  assert.ok(Math.cos(angle)*art.horse.rotation.x>.1&&Math.abs(low)<.015);
 }
});
