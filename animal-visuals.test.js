import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {horseVisual,cowVisual,birdVisual} from './animal-visuals.js';
import {makeBird} from './bird-encounters.js';
import {BIRD_PROFILES} from './bird-natural-history.js';
import {freshState,validSave} from './simulation.js';
import {migrateTransport} from './transport-rules.js';
import {migrateAnimalCare} from './animal-care.js';
import {economyState} from './rural-economy.js';

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
const read=async name=>new GLTFLoader().parseAsync(fs.readFileSync(new URL('./'+name+'.glb',import.meta.url)).buffer,'');
const box=root=>{root.updateMatrixWorld(true);return new T.Box3().setFromObject(root,true)};
const style={head:0,legs:[0,0,0,0]};
test('Canela: ancoragens, passo, crina e contato',async()=>{
 const root=new T.Group(),head=new T.Bone();
 const art=horseVisual(root,head,()=>read('Canela_Magnific_Rig'));await art.request();assert.ok(art.model);
 root.scale.setScalar(.7);
 const v=new T.Vector3(),saddle=art.model.getObjectByName('ANCORA_SELA').getWorldPosition(v);
 assert.ok(Math.abs(saddle.z+.273)<.01&&Math.abs(saddle.y-1.01)<.02);
 const range=[];
 for(let i=0;i<32;i++){art.update(.04,i*.04,{moving:true,walking:true},{},style);range.push(box(root).min.y)}
 console.log('piso passo',Math.min(...range),Math.max(...range));
 assert.ok(range.every(y=>Math.abs(y)<.07));
 for(let i=0;i<60;i++)art.update(.05,i*.05,{stage:'sip',time:i*.05,lower:1},{},style);
 const bounds=box(root);const front=new T.Box3();
 art.model.traverse(o=>{if(o.isSkinnedMesh)for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);if(v.z>.75&&Math.abs(v.x)<.14)front.expandByPoint(v)}});
 console.log('focinho',front.min.toArray(),front.max.toArray(),'altura',bounds.max.y);
 assert.ok(head.reinAnchors.every(a=>Number.isFinite(a.getWorldPosition(v).y)));
 assert.ok(Math.abs(bounds.min.y)<.015);
});
test('Vacas independentes, repouso e 3000 atualizações',async()=>{
 const src=await read('Vaca_Magnific_Cauda_Centro'),a=cowVisual(new T.Group(),()=>src),b=cowVisual(new T.Group(),()=>src);
 await Promise.all([a.request(),b.request()]);
 const standing=box(b.model).max.y;
 for(let i=0;i<137;i++)a.update(.1);
 const resting=box(a.model);console.log('vaca',standing,resting.max.y,resting.min.y);
 assert.ok(resting.max.y<standing-.03);assert.equal(box(b.model).max.y,standing);
 assert.notEqual(a.model.getObjectByName('Corpo'),b.model.getObjectByName('Corpo'));
 for(let i=0;i<3000;i++)a.update(.033,true);
 assert.ok(Math.abs(box(a.model).min.y)<.03);
});
test('Carcará abre, bate, recolhe e não troca outras aves',async()=>{
 const root=new T.Group(),art=birdVisual(root,()=>read('Vila_Santa_Cruz_Ave_Leve'));
 await art.request();const span=()=>box(root).getSize(new T.Vector3()).x;
 art.update(0,false);const closed=span();
 for(let i=1;i<17;i++)art.update(i*.05,true);
 assert.ok(span()>closed*1.6);
 for(let i=17;i<50;i++)art.update(i*.05,false);
 assert.ok(Math.abs(span()-closed)<.01);
 assert.equal(makeBird(BIRD_PROFILES.canario,'canario').raptor,null);
 art.dispose();assert.equal(root.children.length,0);
});
test('Falha e descarte durante carregamento preservam o modelo original',async()=>{
 const root=new T.Group(),fallback=new T.SkinnedMesh();root.add(fallback);
 const a=cowVisual(root,()=>Promise.reject(Error('404 de teste')));await a.request();assert.ok(fallback.visible);
 const b=cowVisual(root,()=>read('Vaca_Magnific_Cauda_Centro'));const pending=b.request();b.dispose();await pending;assert.equal(root.children.length,1);
});
test('Progresso sintético e opções persistem sem incluir os modelos',()=>{
 const s=freshState();migrateAnimalCare(s);migrateTransport(s);const h=economyState(s).horse;
 Object.assign(h,{name:'Canela',cartAttached:true,x:3,z:4});s.money=1401;s.inventory=['turnip'];s.settings={sound:false};
 const restored=JSON.parse(JSON.stringify(s));migrateAnimalCare(restored);migrateTransport(restored);
 assert.ok(validSave(restored));assert.deepEqual(economyState(restored).horse,h);assert.deepEqual(restored.settings,s.settings);
 assert.deepEqual(restored.inventory,s.inventory);assert.equal(restored.money,s.money);assert.deepEqual(restored.animalLocations,s.animalLocations);
});
test('Mimosa: alimento, ordenha única, transporte, recarga e desembarque',async()=>{
 const {harvestAnimal}=await import('./rural-economy.js');
 const {feedAnimal}=await import('./animal-care.js');
 const {loadAnimal,unloadAnimal}=await import('./transport-rules.js');
 const {setToolPacked}=await import('./tool-loadout.js');
 const s=freshState();s.region='farm';migrateAnimalCare(s);migrateTransport(s);
 economyState(s).tools.milker=true;setToolPacked(s,'milker',true);s.tool='milker';
 s.carryingHay=true;feedAnimal(s,'mimosa');s.carryingHay=false;
 const result=harvestAnimal(s,'mimosa');assert.ok(result.changed,result.message);assert.equal(s.held,'milk');
 s.held=null;assert.ok(!harvestAnimal(s,'mimosa').changed);
 Object.assign(s.tractor,{trailer:true,area:'farm',x:13,z:4,angle:0});
 const boarding=loadAnimal(s,'mimosa','farm');assert.ok(boarding.changed,boarding.message);
 const restored=JSON.parse(JSON.stringify(s));migrateTransport(restored);
 assert.equal(restored.tractor.cargo,'mimosa');assert.equal(restored.animalLocations.mimosa,'trailer');
 const exit=unloadAnimal(restored,'farm');assert.ok(exit.changed,exit.message);
 assert.equal(restored.tractor.cargo,null);assert.ok(restored.herdRoutes.mimosa);
});
test('Vaca livre 1,5× em relação ao veículo, ambas 15% menores e com pés no chão',async()=>{
 const source=await read('Vaca_Magnific_Cauda_Centro');
 const free=cowVisual(new T.Group(),()=>source),cargo=cowVisual(new T.Group(),()=>source,true);
 await Promise.all([free.request(),cargo.request()]);
 const size=m=>box(m).getSize(new T.Vector3());
 const a=size(free.model),b=size(cargo.model);
 console.log('Dimensões da vaca',a,b);
 for(const axis of ['x','y','z'])assert.ok(Math.abs(a[axis]/b[axis]-1.5)<.00001);
 assert.equal(cargo.model.scale.y,.93*.85);
 assert.ok(Math.abs(box(free.model).min.y)<.015);
 assert.ok(box(free.model).max.y<2.3);
});
test('O sino leva as três vacas da fazenda ao pasto e de volta às baias',async()=>{
 const {ringHerd,advanceHerd,bodyRadius}=await import('./transport-rules.js');
 const s=freshState(false);s.region='farm';migrateTransport(s);
 for(const place of ['farm','barn']){
  assert.equal(ringHerd(s,'farm').changed,true);
  for(let i=0;i<1200;i++)advanceHerd(s,.05);
  for(const id of ['mimosa','estrela','amora']){
   assert.equal(bodyRadius(id),.8*(id==='amora'?.96:.816));
   assert.equal(s.animalLocations[id],place);
   assert.ok(!s.herdRoutes[id]);
  }
 }
});
