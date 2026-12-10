import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {makeTonGeometry,installTonFarmer} from './avatar.js';
import {DEFAULT_PROFILE} from '../profile-rules.js';
import {nativeSleeveCage} from './native-sleeve.js';
const q=(a,p=.95)=>[...a].sort((a,b)=>a-b)[Math.floor((a.length-1)*p)];
const vertex=(mesh,i)=>mesh.getVertexPosition(i,new T.Vector3());
function rig(profile){
 const farmer=new T.Group(),body=new T.Group();farmer.add(body);
 const legacy={farmer,body,head:new T.Group(),arms:[new T.Group(),new T.Group()],legs:[new T.Group(),new T.Group()],knees:[new T.Group(),new T.Group()],feet:[new T.Group(),new T.Group()],appearance:DEFAULT_PROFILE,setAppearance:p=>p};
 const geometry=makeTonGeometry(),art=installTonFarmer(legacy,{geometry,material:new T.MeshStandardMaterial()},profile);
 return {art,farmer,mesh:farmer.getObjectByName('Malha enviada pelo Ton')};
}
function pose({art,farmer},joint){
 for(let i=0;i<2;i++){
  art.arms[i].rotation.set(joint.x[i],0,joint.z?.[i]||0);art.legs[i].rotation.x=joint.legs?.[i]||0;art.knees[i].rotation.x=joint.knees?.[i]||0;
 }
 art.syncTonPose(!!joint.hold,null,{moving:joint.motion>0,motion:joint.motion||0,time:1,gait:joint.gait||0,action:joint.hold?.85:0});
 farmer.updateMatrixWorld(true);
}

test('upper and lower sleeve remain on the actual arm surface in 5 weighted poses',()=>{
 const r=rig(DEFAULT_PROFILE),m=rig({...DEFAULT_PROFILE,outfit:'winter',clothesColor:'#536e69'});
 const {attribute,offset}=nativeSleeveCage(r.mesh.geometry),p=r.mesh.geometry.attributes.position,normal=r.mesh.geometry.attributes.normal,good=[];
 for(let i=0;i<p.count;i++)if(attribute.getX(i)>.72)good.push(i);
 assert.ok(good.length>440,good.length);
 assert.ok(good.filter(i=>p.getX(i)<0).length>205&&good.filter(i=>p.getX(i)>0).length>205);
 assert.ok(good.filter(i=>p.getY(i)>.865).length>80&&good.filter(i=>p.getY(i)<.756).length>80);
 const poses={rest:{x:[0,0]},extend:{x:[-1.60,-1.44],hold:true},flex:{x:[-.73,-2.02],hold:true},walkA:{x:[-.58,.54],legs:[.42,-.42],knees:[.21,.01],motion:1,gait:1.35},walkB:{x:[.51,-.54],legs:[-.42,.42],knees:[.03,.27],motion:1,gait:4.46}};
 for(const [name,joint] of Object.entries(poses)){
  pose(r,joint);pose(m,joint);
  const delta=good.map(i=>vertex(m.mesh,i).distanceTo(vertex(r.mesh,i)));
  let out=0,neg=0;
  for(const i of good){
   const a=vertex(r.mesh,i),bb=vertex(m.mesh,i),dv=bb.sub(a),origOffset=new T.Vector3(offset[3*i],offset[3*i+1],offset[3*i+2]);
   const base=new T.Vector3().fromBufferAttribute(p,i),projected=r.mesh.applyBoneTransform(i,base.clone().add(origOffset)).sub(r.mesh.applyBoneTransform(i,base));
   if(dv.dot(projected)>0)out++;else neg++;
  }
  console.log(name,{samples:delta.length,median:q(delta,.5),p95:q(delta),max:Math.max(...delta),out,neg});
  assert.ok(q(delta)<.014&&Math.max(...delta)<.019,name);
  assert.ok(out/good.length>.995,name);
 }
 assert.deepEqual(m.mesh.geometry.attributes.skinIndex.array,r.mesh.geometry.attributes.skinIndex.array);
 assert.deepEqual(m.mesh.geometry.attributes.skinWeight.array,r.mesh.geometry.attributes.skinWeight.array);
 assert.equal(m.farmer.getObjectByName('manga-esculpida-sarja-1'),undefined,'no independently skinned tube remains');
});
