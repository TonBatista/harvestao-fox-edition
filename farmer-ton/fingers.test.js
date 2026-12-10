import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {makeTonGeometry,installTonFarmer} from './avatar.js';
import {BONES} from './weights.js';

const pair=[[BONES.leftHand,BONES.leftFingers,BONES.leftThumb],[BONES.rightHand,BONES.rightFingers,BONES.rightThumb]];
function fixture(){
 const stub=()=>new T.Group(),farmer=stub(),body=stub();
 farmer.add(body);
 const legacy={farmer,body,head:stub(),arms:[stub(),stub()],legs:[stub(),stub()],knees:[stub(),stub()],feet:[stub(),stub()],setAppearance(){},appearance:{avatarModel:'approved'}};
 const art=installTonFarmer(legacy,{geometry:makeTonGeometry(),material:new T.MeshBasicMaterial()});
 return {farmer,art,mesh:farmer.getObjectByName('Malha enviada pelo Ton')};
}
function measure({farmer,art,mesh},options,holding=false,tool=null){
 art.syncTonPose(holding,tool,options);farmer.updateMatrixWorld(true);
 const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
 return pair.map(([hand,...targets])=>targets.map(target=>{
  const values=[];
  for(let i=0;i<position.count;i++){
   if(![0,1,2,3].some(j=>skinIndex.getComponent(i,j)===target&&skinWeight.getComponent(i,j)>.65))continue;
   const site=mesh.applyBoneTransform(i,new T.Vector3().fromBufferAttribute(position,i));
   // Eliminate forearm and wrist motion: only actual phalanx deformation
   // in the palm's coordinate frame counts toward these measurements.
   values.push(mesh.skeleton.bones[hand].worldToLocal(mesh.localToWorld(site)));
  }
  return values;
 }));
}
function deviation(a,b){assert.equal(a.length,b.length);return Math.max(...a.map((x,i)=>x.distanceTo(b[i])))}
test('the thumb and grouped four fingers are real weighted child joints on each palm',()=>{
 const f=fixture(),m=f.mesh,b=m.skeleton.bones;
 assert.equal(b.length,28);
 for(const [hand,k,t] of pair){
  assert.equal(b[k].parent,b[hand]);assert.equal(b[t].parent,b[hand]);
  assert.notEqual(b[k].position.distanceTo(b[t].position),0);
 }
 for(const d of measure(f,{time:0})) {assert.ok(d[0].length>35);assert.ok(d[1].length>5);}
 assert.ok(m.geometry.attributes.skinIndex.array.every(n=>n<24));
});
test('vertices move independently of the wrist in idle and gait, carry, tool grip and reins',()=>{
 const f=fixture(),idle=measure(f,{time:0}),idleOpen=[0,1].map(i=>measure(f,{time:(Math.PI*1.5-i*1.20)/1.62})[i]),idleClose=[0,1].map(i=>measure(f,{time:(Math.PI*.5-i*1.20)/1.62})[i]),walk=measure(f,{gait:.52,motion:1}),walkNext=measure(f,{gait:2.6,motion:1});
 const grip=measure(f,{time:.65,action:.9},true);
 const carry=measure(f,{time:.65,carrying:true},true);
 const ride=measure(f,{time:.65,seated:true},true);
 for(let i=0;i<2;i++){
  assert.ok(deviation(idleOpen[i][0],idleClose[i][0])>.020);
  assert.ok(deviation(idleOpen[i][1],idleClose[i][1])>.009);
  assert.ok(deviation(walk[i][0],walkNext[i][0])>.017);
  assert.ok(deviation(walk[i][1],walkNext[i][1])>.004);
  for(const p of [carry,ride]){
   assert.ok(deviation(idle[i][0],p[i][0])>.024);
   assert.ok(deviation(idle[i][1],p[i][1])>.006);
  }
 }
 assert.ok(deviation(idle[1][0],grip[1][0])>.047);
 assert.ok(deviation(idle[1][1],grip[1][1])>.014);
 assert.ok(deviation(idle[1][0],grip[1][0])>deviation(idle[0][0],grip[0][0])*2);
});
