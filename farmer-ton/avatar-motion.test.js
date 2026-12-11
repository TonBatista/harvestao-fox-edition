import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {DEFAULT_PROFILE} from '../profile-rules.js';
import {installTonFarmer,makeTonGeometry} from './avatar.js';
import {createAvatarMotion,HAIR_BONE_REST} from './avatar-motion.js';

function timeline(rate,secs=1.5){
 const anim=createAvatarMotion(),samples=[];
 for(let i=0;i<=Math.round(rate*secs);i++){
  const t=i/rate,p=anim.update({time:t,dt:1/rate,motion:1,gait:2*Math.PI*t*1.8});
  samples.push({s:p.scaleY,width:p.scaleX,deep:p.scaleZ,
   u:p.hair[0].x,tip:p.hair[1].x,right:p.hair[2].x});
 }
 return samples;
}
const range=a=>Math.max(...a)-Math.min(...a);
test('walk compresses and extends twice per stride while keeping volume and frame-rate agreement',()=>{
 const samples=timeline(60),s=samples.map(x=>x.s);
 assert.ok(Math.min(...s)<.975&&Math.max(...s)>1.024);
 assert.ok(samples.every(p=>Math.abs(p.s*p.width*p.deep-1)<1e-10));
 const last=rate=>timeline(rate).at(-1);
 assert.ok(Math.abs(last(30).s-last(120).s)<.012);
 assert.ok(Math.abs(last(30).tip-last(120).tip)<.023);
 assert.ok(range(samples.map(x=>x.tip))>.09);
 assert.ok(samples.some(p=>Math.abs(p.u-p.tip)>.038&&Math.abs(p.u-p.right)>.020));
});
test('squash settles to a clean idle and stays neutral during driving, riding, sleeping and jumps',()=>{
 const anim=createAvatarMotion();let p;
 for(let i=0;i<12;i++)p=anim.update({time:i/30,dt:1/30,motion:1,gait:i*.2,runBlend:1});
 assert.ok(Math.abs(p.scaleY-1)>.01);
 for(let i=0;i<50;i++)p=anim.update({time:1+i/30,dt:1/30});
 assert.ok(Math.abs(p.scaleY-1)<.0001);
 assert.ok(p.hair.every(b=>Math.abs(b.x)<.016&&Math.abs(b.y)<.001&&Math.abs(b.z)<.02));
 for(const flag of ['suspended','seated']){
  p=anim.update({time:3,dt:.031,motion:1,gait:1.52,[flag]:true});
  assert.deepEqual([p.scaleX,p.scaleY,p.scaleZ],[1,1,1]);
 }
});
function fixture(profile){
 const farmer=new T.Group(),body=new T.Group(),head=new T.Group(),
  arms=[new T.Group(),new T.Group()],legs=[new T.Group(),new T.Group()],
  knees=[new T.Group(),new T.Group()],feet=[new T.Group(),new T.Group()];
 farmer.add(body);
 const legacy={farmer,body,head,arms,legs,knees,feet,setAppearance:p=>p};
 const art=installTonFarmer(legacy,{geometry:makeTonGeometry(),material:new T.MeshStandardMaterial()},profile);
 const mesh=farmer.getObjectByName('Malha enviada pelo Ton');
 return {farmer,art,mesh,group:mesh.parent};
}
test('new artists’ braid bones use stable rig indices and bind pivots without rearranging the original rig',()=>{
 const {mesh,farmer,art}=fixture(DEFAULT_PROFILE),bones=mesh.skeleton.bones;
 assert.equal(bones.length,28);assert.equal(bones[1].name,'Cabeça');
 const xyz=new T.Vector3(),bindWorld=new T.Matrix4();
 for(const def of HAIR_BONE_REST){
  const b=bones[def.index];assert.equal(b.name,def.name);assert.equal(b.parent,bones[def.parent]);
  xyz.setFromMatrixPosition(bindWorld.copy(mesh.skeleton.boneInverses[def.index]).invert());
  assert.ok(xyz.distanceTo(new T.Vector3(...def.position))<1e-8);
 }
 for(let i=1;i<48;i++)art.syncTonPose(false,null,{time:i/60,dt:1/60,motion:1,gait:i*.18});
 farmer.updateMatrixWorld(true);
 const l=bones[24].rotation,r=bones[26].rotation,tip=bones[25].rotation;
 assert.ok(Math.abs(l.x-r.x)>.01&&Math.abs(tip.x-l.x)>.025);
});
test('female braid/ponytail and male loose fringe follow the new secondary gait',()=>{
 const f=fixture({...DEFAULT_PROFILE,sex:'female',hat:'none',hairstyle:'braids'});
 const m=fixture({...DEFAULT_PROFILE,sex:'male',hat:'none',hairstyle:'short'});
 const braid=f.farmer.getObjectByName('fazendeira-tranca-esquerda');
 assert.ok(braid);const fringe=m.farmer.getObjectByName('cabelo-fox-short').userData.fringe;
 const s=[],braids=[],fringes=[];
 for(let i=1;i<=16;i++){const p={time:i/60,dt:1/60,motion:1,gait:i*.19};f.art.syncTonPose(false,null,p);m.art.syncTonPose(false,null,p);s.push([f.group.scale.y,m.group.scale.y]);braids.push(braid.rotation.x);fringes.push(fringe.rotation.x);}
 assert.ok(range(braids)>.025);
 assert.ok(range(fringes)>.005);
 assert.ok(range(s.map(x=>x[0]))>.034&&range(s.map(x=>x[1]))>.034);
 f.art.setAppearance({...DEFAULT_PROFILE,sex:'female',hat:'none',hairstyle:'ponytail'});
 const pony=f.farmer.getObjectByName('fazendeira-rabo-de-cavalo-dinamico');assert.ok(pony);
 for(let i=17;i<=36;i++)f.art.syncTonPose(false,null,{time:i/60,dt:1/60,motion:1,gait:i*.19});
 assert.ok(Math.abs(pony.rotation.x)>.015||Math.abs(pony.rotation.z)>.020);
});
test('default male’s baked hair moves on its UV islands without touching the cap, torso or bind geometry',()=>{
 const f=fixture(DEFAULT_PROFILE),a=f.mesh.geometry.attributes.foxNativeFlex,cap=f.mesh.geometry.attributes.foxOldCap;
 let enabled=0;
 for(let i=0;i<a.count;i++)if(a.getX(i)>.10){
  enabled++;assert.ok(cap.getX(i)<.14);assert.ok(f.mesh.geometry.attributes.position.getY(i)>1.16);
 }
 assert.ok(enabled>140&&enabled<650);
 const g=f.mesh.geometry.attributes.position.array.slice(),p=f.mesh.userData.nativeHairMotion;
 const peaks=[];
 for(let i=1;i<=48;i++){f.art.syncTonPose(false,null,{time:i/60,dt:1/60,gait:i*.23,motion:1});peaks.push(p.length());}
 assert.ok(Math.max(...peaks)>.003&&Math.max(...peaks)<.012);
 assert.deepEqual(f.mesh.geometry.attributes.position.array,g);
 const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>',uniforms:{}};
 f.mesh.material.onBeforeCompile(shader);
 assert.ok(shader.vertexShader.includes('transformed+=foxNativeFlex*foxNativeHairMotion'));
 assert.strictEqual(shader.uniforms.foxNativeHairMotion.value,p);
 f.art.setAppearance({...DEFAULT_PROFILE,hat:'straw'});assert.deepEqual(p.toArray(),[0,0,0]);
});

test('running has an airborne beat, more knee lift, and a distinct but restrained arm loop',async()=>{
 const {sampleStride,runSuspension}=await import('./avatar-motion.js');
 const states=[0,1].map(run=>{
  const anim=createAvatarMotion(),values=[];
  for(let i=0;i<120;i++){const t=i/60;const phase=t*Math.PI*2*(run?2.55:1.76);
   const p=anim.update({time:t,dt:1/60,gait:phase,motion:1,runBlend:run});
   const q=sampleStride(phase,run,1),r=sampleStride(phase+Math.PI,run,1);
   values.push({air:!q.ground&&!r.ground,foot:q.lift,bounce:runSuspension(phase,run,1),shoulder:p.arm[0].shoulder.y,elbow:p.arm[0].flex,wind:p.hair[0].x});
  }
  return values.slice(25);
 });
 const max=(a,k)=>Math.max(...a.map(x=>x[k])),min=(a,k)=>Math.min(...a.map(x=>x[k]));
 assert.equal(states[0].some(x=>x.air),false);assert.ok(states[1].some(x=>x.air&&x.bounce>.026));
 assert.ok(max(states[1],'foot')>2.1*max(states[0],'foot'));
 assert.ok(range(states[0].map(x=>x.shoulder))<.012&&range(states[1].map(x=>x.shoulder))<.022);
 assert.ok(min(states[1],'wind')>.40&&max(states[1],'wind')<1.03);
 assert.ok(max(states[1],'elbow')>2.3*max(states[0],'elbow'));
});
test('shoulder socket stays stable in work and mounted poses and trailing hair settles',()=>{
 const a=createAvatarMotion();
 for(let i=0;i<55;i++)a.update({dt:1/60,time:i/60,gait:i*.27,motion:1,runBlend:1});
 const start=a.pose.hair[0].x;
 for(let i=0;i<5;i++)a.update({dt:1/60,time:1+i/60,motion:1,runBlend:1,gait:i*.21,carrying:true});
 assert.ok(a.pose.arm[0].flex<.05);
 let p;
 for(let i=0;i<55;i++)p=a.update({dt:1/60,time:1.1+i/60,motion:1,runBlend:1,seated:true});
 assert.ok(Math.abs(p.hair[0].x)<.016&&start>.45);
 assert.ok(Math.abs(p.arm[0].shoulder.z)<2e-5);assert.equal(p.scaleY,1);
});

test('authored idle-to-run keys keep heel, push and recovery continuous',async()=>{
 const {sampleStride,sampleArmSwing}=await import('./avatar-motion.js');
 const full=Math.PI*2;
 for(const run of [0,.5,1]){
  const stance=.635+(.432-.635)*run;
  const touchdown=sampleStride(0,run),last=sampleStride(full-1e-5,run);
  const push=sampleStride(full*stance-1e-5,run),release=sampleStride(full*stance+1e-5,run);
  assert.ok(touchdown.toe<0&&push.toe>.31);
  for(const key of ['footZ','lift','toe']){
   assert.ok(Math.abs(touchdown[key]-last[key])<.0001);
   assert.ok(Math.abs(push[key]-release[key])<.0001);
  }
  assert.ok(sampleArmSwing(0,run,1)>0&&sampleArmSwing(Math.PI,run,1)<0);
  assert.equal(Math.abs(sampleArmSwing(0,run,0)),0);
  assert.ok(Math.abs(sampleArmSwing(full-1e-5,run,1)-sampleArmSwing(0,run,1))<.001);
 }
});

test('running uses a diagonal contact pair, never the same-side arm and leg',async()=>{
 const {sampleStride,sampleArmSwing}=await import('./avatar-motion.js');
 for(const legPhase of [0,.16,Math.PI,Math.PI+.16]){
  const rightLeg=sampleStride(legPhase,1,1).footZ,leftLeg=sampleStride(legPhase+Math.PI,1,1).footZ;
  // An arm rotates from a downwards bind vector: negative pitch brings the wrist forward.
  const rightArm=-sampleArmSwing(legPhase,1,1),leftArm=-sampleArmSwing(legPhase+Math.PI,1,1);
  assert.ok((rightLeg-leftLeg)*(rightArm-leftArm)<-.15,{rightLeg,leftLeg,rightArm,leftArm});
 }
});
