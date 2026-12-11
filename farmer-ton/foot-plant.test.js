import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {makeFootPlacement} from './foot-plant.js';
import {sampleStride} from './avatar-motion.js';
import {REST} from './weights.js';
function scene(){
 const actor=new T.Group(),body=new T.Group(),group=new T.Group(),root=new T.Group();actor.add(body);body.add(group);group.add(root);
 const make=(parent,x,y,z)=>{const b=new T.Bone();b.position.set(x,y,z);parent.add(b);return b;};
 const hips=[],knees=[],feet=[],helpers=[];
 for(const s of [-1,1]){
  const h=make(root,s*REST.hip[0],REST.hip[1],REST.hip[2]);hips.push(h);
  const k=make(h,s*.001,-REST.thigh,REST.kneeShift);knees.push(k);
  const f=make(k,s*.003,-REST.shin,REST.ankleShift);feet.push(f);
  helpers.push(make(h,s*.001,-REST.thigh,REST.kneeShift));
 }
 return {actor,body,feet,solver:makeFootPlacement(group,hips,knees,helpers,feet),hips,knees};
}
test('2-link ankle solver holds actual foot bones during a world-space midstance',()=>{
 const {actor,body,solver,feet,hips,knees}=scene(),floor=(x,z)=>.02*z,tmp=new T.Vector3(),
  left=[],right=[],plain=[],targets=[];
 for(let i=0;i<135;i++){
  const z=i*.032,angle=.06,phase=z/1.05*2*Math.PI;
  actor.position.set(0,.05+floor(0,z),z);actor.rotation.y=angle;
  body.position.y=-.036;body.rotation.x=.028;
  for(let j=0;j<2;j++){hips[j].rotation.set(0,0,0);knees[j].rotation.set(0,0,0);feet[j].rotation.set(0,0,0);}
  solver.update({gait:phase,motion:1,runBlend:0,dt:1/70,worldYaw:angle,groundSample:floor});
  for(let j=0;j<2;j++){
   const p=solver.contact[j],q=feet[j].getWorldPosition(tmp);
   if(i>7&&p.weight>.92){
    const goalY=floor(p.worldX,p.worldZ)+.05+p.ankleNeutral.y;
    targets.push(Math.hypot(q.x-p.worldX,q.y-goalY,q.z-p.worldZ));
    const list=j?right:left;
    list.push({i,z:q.z,x:q.x});
    if(!j)plain.push({i,z:z+sampleStride(phase,0,1).footZ});
   }
  }
 }
 assert.ok(left.length>=3&&right.length>=3,JSON.stringify({left,right}));
 const travel=a=>a.flatMap((x,i)=>i&&x.i-a[i-1].i===1?[Math.abs(x.z-a[i-1].z)]:[]);
 const max=a=>Math.max(...travel(a)),avg=a=>travel(a).reduce((a,b)=>a+b,0)/travel(a).length;
 assert.ok(max(left)<.013&&max(right)<.013,JSON.stringify({left,right,ml:max(left),mr:max(right),mp:max(plain),me:Math.max(...targets)}));
 assert.ok(avg(left)<avg(plain)*.65,JSON.stringify({plantedAverage:avg(left),legacyAverage:avg(plain)}));
 assert.ok(Math.max(...targets)<.022,JSON.stringify(targets));
 console.log('Stance slide per 32 mm travel:',{planted:avg(left),legacy:avg(plain),maxGroundDistance:Math.max(...targets)});
});
test('teleports and turns release rather than dragging the leg to the previous tile',()=>{
 const {actor,body,feet,solver}=scene(),floor=()=>0;
 body.position.y=-.032;
 const apply=(gait,worldYaw,flags={})=>solver.update({gait,worldYaw,motion:1,dt:1/60,groundSample:floor,...flags});
 for(let i=0;i<65;i++){actor.position.z+=.021;apply(actor.position.z*2*Math.PI,0);}
 actor.position.x=100;actor.position.z=-100;actor.rotation.y=Math.PI;
 apply(4.6,Math.PI);
 assert.ok(solver.contact.every(p=>p.weight===0&&!p.holding));
 apply(4.6,Math.PI,{suspended:true});
 assert.ok(solver.contact.every(p=>p.weight===0&&!p.holding));
 for(const f of feet)assert.ok(f.getWorldPosition(new T.Vector3()).length()>100);
});
