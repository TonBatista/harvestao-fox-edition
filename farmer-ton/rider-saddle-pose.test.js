import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../three.module.js';
import {horseModel,OWNED_HORSE_SCALE,saddleDriverPose} from '../horse-cart.js';
import {REST} from './weights.js';
import {poseSaddleLeg,SADDLE_RIDER_LIFT} from './rider-saddle-pose.js';

function sample({x,z,angle},classic,old,moving){
 const world=new T.Group(),horse=horseModel(OWNED_HORSE_SCALE);
 world.add(horse.root);
 horse.root.position.set(x,.04,z);horse.root.rotation.y=angle;
 horse.animate(moving?.065:0,2.075);
 const pose=saddleDriverPose({x,z,angle},OWNED_HORSE_SCALE,horse.horse.position.y);
 const rider=new T.Group();rider.scale.setScalar(.82);rider.position.set(pose.x,.04+pose.y+(old?0:SADDLE_RIDER_LIFT),pose.z);rider.rotation.y=angle;world.add(rider);
 const barrel=horse.horse.children.find(x=>x.isSkinnedMesh),clearances=[];
 for(const side of [-1,1]){
  const hip=new T.Bone(),knee=new T.Bone(),boot=new T.Bone();
  rider.add(hip);hip.add(knee);knee.add(boot);
  hip.position.set(side*(classic?.155:REST.hip[0]),classic?.49:REST.hip[1],classic?0:REST.hip[2]);
  knee.position.set(classic?0:side*.001,classic?-.22:-REST.thigh,classic?0:REST.kneeShift);
  boot.position.set(classic?0:side*.003,classic?-.21:-REST.shin,classic?0:REST.ankleShift);
  if(old){hip.rotation.set(-.76,0,side*.36);knee.rotation.x=1.13;boot.rotation.x=-.18;}
  else poseSaddleLeg(hip,knee,boot,side);
  world.updateMatrixWorld(true);
  const k=knee.getWorldPosition(new T.Vector3()),f=boot.getWorldPosition(new T.Vector3());
  const ray=new T.Raycaster(),outside=new T.Vector3(Math.cos(angle)*side,0,-Math.sin(angle)*side);
  for(const t of [0,.25,.65,1]){
   const p=k.clone().lerp(f,t);
   ray.set(p.clone().addScaledVector(outside,1),outside.clone().negate());
   const hit=ray.intersectObject(barrel,false)[0];
   const gap=hit?p.clone().sub(hit.point).dot(outside):.3;
   clearances.push({side,t,gap});
  }
  const out=new T.Vector3(0,1,0).applyQuaternion(boot.getWorldQuaternion(new T.Quaternion()));
  if(!old)assert.ok(out.y>.999,'boot stays level with the rider');
 }
 return clearances;
}
test('both rigs straddle the animated horse barrel instead of burying boots',()=>{
 for(const classic of [false,true])for(const moving of [false,true])for(const angle of [0,1.24]){
  const next=sample({x:-3,z:2,angle},classic,false,moving);
  const old=sample({x:-3,z:2,angle},classic,true,moving);
  const at=arr=>Math.min(...arr.filter(x=>x.t>=.65).map(x=>x.gap)),kneeMin=Math.min(...next.filter(x=>x.t===0).map(x=>x.gap));
  console.log({classic,moving,angle,bootBefore:at(old),bootAfter:at(next),kneeMin});
  assert.ok(at(next)>.055&&at(next)>at(old)+.09,JSON.stringify({old,next}));
  assert.ok(kneeMin>.039);
 }
});
