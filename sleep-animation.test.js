import test from 'node:test';
import assert from 'node:assert/strict';
import {bedPose} from './sleep-pose.js';
import {mountSleepTransition} from './sleep-transition.js';
import {makeQuilt,makePillow} from './bed-quilt.js';
import {Group,Bone,SkinnedMesh,Skeleton,SphereGeometry,Uint16BufferAttribute,Float32BufferAttribute} from './three.module.js';

test('bed approach rounds the footboard, sits, lifts in sequence, then unrolls',()=>{
 for(const side of [-1,1]){
  const pose=u=>bedPose('settle',u,{x:-3.7,z:-.08,side,angle:Math.PI});
  for(let k=0;k<=19;k++){
   const p=pose(k/100);
   assert.ok(Math.abs(p.px)>1.32||p.pz>1.85);
  }
  const sit=pose(.35),swing=pose(.45),rest=pose(.75);
  assert.ok(Math.abs(sit.px)>.9&&sit.limbs.every(l=>l.knee>1.25));
  assert.ok(Math.abs(swing.limbs[0].hip-swing.limbs[1].hip)>.02);
  assert.ok(swing.limbs.some(l=>l.hip+swing.lean<-1.9));
  assert.ok(rest.lean<-1.2&&rest.press>=1&&rest.cover===0);
  assert.equal(pose(.82).eyes,1);
  let prev=0;
  for(let k=76;k<=100;k++){
   const p=pose(k/100);assert.ok(p.cover>=prev);prev=p.cover;
  }
  assert.equal(prev,1);
  assert.equal(bedPose('wake',0).cover,1);
  assert.equal(bedPose('wake',.28).cover,0);
 }
});

test('the quilt fits a skinned volume in rotated bed space and relaxes after use',()=>{
 const original=globalThis.document,noop=()=>{};
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]??noop})})};
 try{
  const bed=new Group(),farmer=new Group(),quilt=makeQuilt(),pillow=makePillow();
  bed.position.set(-1.8,0,2.3);bed.rotation.y=Math.PI/2;
  bed.add(quilt,pillow,farmer);farmer.name='fox-atelier';
  const g=new SphereGeometry(.24,24,16),count=g.attributes.position.count;
  g.setAttribute('skinIndex',new Uint16BufferAttribute(new Uint16Array(count*4),4));
  g.setAttribute('skinWeight',new Float32BufferAttribute(Array.from({length:count*4},(_,i)=>i%4===0?1:0),4));
  const model=new SkinnedMesh(g),bone=new Bone();model.add(bone);
  model.bind(new Skeleton([bone]));farmer.add(model);bone.position.set(.16,.95,-.2);
  const a=quilt.geometry.attributes.position,original=a.array.slice();
  const mid=pillow.geometry.attributes.position,top=mid.getY(0);
  pillow.userData.press(1);assert.ok(mid.getY(0)<top-.04);
  for(const q of [0,.1,.7,.92,1])quilt.userData.drape(q,1,1,2,farmer);
  assert.ok(a.array.every(Number.isFinite));
  let high=0;
  for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i)-.16)<.04&&Math.abs(a.getZ(i)+.2)<.03)high=Math.max(high,a.getY(i));
  assert.ok(high>1.19);
  quilt.userData.drape(1,0,0,0);
  assert.deepEqual(a.array,original);
 }finally{globalThis.document=original}
});

test('one dawn per rest, no double input, fade releases, bed landing used',()=>{
 const original=globalThis.document;
 const shade={style:{},setAttribute(){}};
 globalThis.document={body:{append(){}},createElement:()=>shade};
 try{
  let days=0,pianos=0,crows=0,saves=0,stage;
  const state={player:{x:0,z:0,angle:0}};
  const world={area:'house',setSleepScene(v){stage=v?.stage;return {x:2,z:3,angle:1}},rebuild(){},
   travel(id,[x,z]){assert.equal(id,'house');Object.assign(state.player,{x,z})}};
  const controller=mountSleepTransition({state,world,advance(){days++},hud(){},beforeOpen(){},save(){saves++},
   audio:{sleepPiano(){pianos++},rooster(){crows++}}});
  for(let run=1;run<=2;run++){
   controller.start();controller.start();controller.update(5);
   assert.equal(stage,'asleep');assert.equal(+shade.style.opacity,0);
   for(let i=0;i<230;i++)controller.update(.05);
   assert.equal(controller.active,false);assert.equal(shade.style.pointerEvents,'none');
   assert.deepEqual([days,pianos,crows,saves],[run,run,run,run*2]);
   assert.deepEqual(state.player,{x:2,z:3,angle:1});
  }
 }finally{globalThis.document=original}
});

test('quilt uses the visible modular avatar, waits for a loaded skin and clears the old fitting',()=>{
 const original=globalThis.document,noop=()=>{};
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]??noop})})};
 try{
  const bed=new Group(),farmer=new Group(),modular=new Group(),old=new Group(),quilt=makeQuilt();
  bed.rotation.y=-Math.PI*.5;bed.position.set(3,0,-2);
  bed.add(quilt,farmer);farmer.add(old,modular);
  old.name='fox-atelier';old.visible=false;modular.name='avatar-modular-jogador';
  const makeSkin=(x,y,z,r)=>{
   const g=new SphereGeometry(r,32,24),count=g.attributes.position.count;
   g.setAttribute('skinIndex',new Uint16BufferAttribute(new Uint16Array(count*4),4));
   g.setAttribute('skinWeight',new Float32BufferAttribute(Array.from({length:count*4},(_,i)=>i%4===0?1:0),4));
   const m=new SkinnedMesh(g),bone=new Bone();m.add(bone);m.bind(new Skeleton([bone]));bone.position.set(x,y,z);return m;
  };
  old.add(makeSkin(0,.98,-.24,.45));
  const field=quilt.geometry.attributes.position;
  const before=field.array.slice(),high=()=>{let top=0;for(let i=0;i<field.count;i++)if(Math.abs(field.getX(i))<.08&&Math.abs(field.getZ(i)+.24)<.065)top=Math.max(top,field.getY(i));return top};
  quilt.userData.drape(1,1,1,2,farmer);
  assert.ok(high()<.94,'hidden atelier cannot contribute');
  const m=makeSkin(0,1.05,-.24,.25);modular.add(m);
  quilt.userData.drape(1,1,1,2,farmer);
  assert.ok(high()>1.32&&high()<1.46,'visible modular clothing fits even with unchanged frame time');
  quilt.userData.drape(1,0,0,0);
  assert.deepEqual(field.array,before);
  modular.visible=false;
  quilt.userData.drape(1,1,1,2,farmer);
  assert.ok(high()<.94,'no stale volume after old skin disappears');
 }finally{globalThis.document=original}
});
