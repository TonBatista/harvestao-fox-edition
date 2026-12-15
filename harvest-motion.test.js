import test from 'node:test';
import assert from 'node:assert/strict';
import {HARVEST_SECONDS,HARVEST_GRASP,harvestPose,collectionProfile,collectionTarget} from './harvest-motion.js';

test('the hand waits to grasp the crop, then lifts before easing into carry',()=>{
 const before=harvestPose(HARVEST_GRASP-.00001),grasp=harvestPose(HARVEST_GRASP);
 assert.equal(before.grasped,false);
 assert.equal(grasp.grasped,true);
 assert.equal(grasp.reachWeight,1);
 assert.equal(grasp.targetLift,0);
 assert.ok(grasp.pitch>.55&&grasp.drop<-.1&&grasp.plant>.9);
 assert.ok(HARVEST_SECONDS>.85&&HARVEST_SECONDS<1.25);
 assert.equal(harvestPose(1).targetLift,1);
 assert.equal(harvestPose(1).carry,1);
 assert.equal(harvestPose(1).reachWeight,0);
});

test('squash and rebound preserve visual volume and softly return to neutral',()=>{
 assert.ok(harvestPose(.45).scaleY<.97);
 assert.ok(harvestPose(.83).scaleY>1.01);
 for(let i=0;i<=100;i++){
  const phase=harvestPose(i/100),v=phase.scaleY*phase.scaleXZ**2;
  assert.ok(Math.abs(v-1)<1e-8);
  for(const value of Object.values(phase))if(typeof value==='number')assert.ok(Number.isFinite(value));
 }
 for(const p of [-1,0,1,1.5]){
  const a=harvestPose(p);
  assert.equal(a.scaleY,1);assert.equal(a.scaleXZ,1);
  assert.ok(Math.abs(a.drop)<1e-9);
  assert.ok(Math.abs(a.pitch)<1e-9);
 }
});

test('egg, milk, wool, forage and station pickups share the contact-to-lift arc at natural heights',()=>{
 for(const kind of ['egg','milk','wool','forage','station','hay']){
  const profile=collectionProfile(kind),reach=harvestPose(.41,kind),lift=harvestPose(.82,kind),settle=harvestPose(1,kind);
  assert.equal(harvestPose(profile.grasp-.01,kind).grasped,false);
  assert.equal(harvestPose(profile.grasp,kind).grasped,true);
  assert.ok(reach.drop<0&&reach.scaleY<1&&reach.reachWeight>.95);
  assert.ok(lift.scaleY>1&&lift.carry>.8);
  assert.equal(settle.scaleY,1);
  assert.ok(profile.duration>0&&profile.duration<=HARVEST_SECONDS);
 }
 assert.ok(harvestPose(.47,'egg').pitch>harvestPose(.47,'milk').pitch);
 assert.ok(harvestPose(.47,'milk').pitch>harvestPose(.47,'wool').pitch);
});

test('nest pickups use the art anchor and animal reaches never pull the avatar into the stall',()=>{
 const player={x:1,z:0,angle:0};
 const egg=collectionTarget(player,{x:1,z:.4,data:{pickup:{x:1,z:.84,height:.28}}},'egg');
 assert.deepEqual(egg,{x:1,z:.84,height:.28});
 const milk=collectionTarget(player,{x:4,z:0},'milk');
 assert.equal(milk.x,1.8);
 assert.equal(milk.height,.71);
 assert.deepEqual(player,{x:1,z:0,angle:0});
});
