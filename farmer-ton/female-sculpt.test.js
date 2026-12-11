import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {makeTonGeometry,installTonFarmer} from './avatar.js';
import {buildOriginalFemaleGeometry} from './female-sculpt.js';
import {BONES} from "./weights.js";
import {DEFAULT_PROFILE} from '../profile-rules.js';

test('the new sculpt has independent authored topology and full finger skinning',()=>{
 const topology=buildOriginalFemaleGeometry(),ton=makeTonGeometry();
 assert.notEqual(topology.attributes.position.count,ton.attributes.position.count);
 assert.notEqual(topology.index.count,ton.index.count);
 const w=topology.attributes.skinWeight,ids=topology.attributes.skinIndex,n=topology.attributes.normal,p=topology.attributes.position,controlled=new Map();
 const wanted=[BONES.leftFingers,BONES.rightFingers,BONES.leftThumb,BONES.rightThumb];
 for(let i=0;i<w.count;i++){
  const weights=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];
  assert.ok(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<1e-6);
  assert.ok([n.getX(i),n.getY(i),n.getZ(i),p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite));
  for(let j=0;j<4;j++){
   const id=ids.array[i*4+j];
   if(wanted.includes(id)&&weights[j]>.95&&!controlled.has(id))controlled.set(id,i);
  }
 }
 assert.equal(controlled.size,4);
 const farmer=new T.Group(),body=new T.Group();farmer.add(body);
 const fixture={farmer,body,head:new T.Group(),arms:[new T.Group(),new T.Group()],legs:[new T.Group(),new T.Group()],knees:[new T.Group(),new T.Group()],feet:[new T.Group(),new T.Group()],appearance:DEFAULT_PROFILE,setAppearance:p=>p};
 const art=installTonFarmer(fixture,{geometry:ton,material:new T.MeshStandardMaterial()});
 art.setAppearance({...DEFAULT_PROFILE,sex:'female',hat:'none',hairstyle:'braids'});
 const female=farmer.getObjectByName('fazendeira-fox-malha-original'),male=farmer.getObjectByName('Malha enviada pelo Ton');
 assert.equal(female.skeleton,male.skeleton);
 assert.equal(female.skeleton.bones.length,28);
 assert.ok(female.visible&&male.visible);
 assert.ok(female.geometry.boundingBox.min.y>1.02,'fallback contains only the head and neck');
 const nativeControls=new Map();
 const weights=male.geometry.attributes.skinWeight,index=male.geometry.attributes.skinIndex;
 for(let i=0;i<weights.count;i++)for(let j=0;j<4;j++)if(wanted.includes(index.array[i*4+j])&&weights.array[i*4+j]>.50)nativeControls.set(index.array[i*4+j],i);
 assert.equal(nativeControls.size,4);
 function sample(gripping){
  art.syncTonPose(gripping,null,{time:.43,motion:0,carrying:gripping});
  farmer.updateMatrixWorld(true);female.skeleton.update();
  return Array.from(nativeControls.values(),id=>male.getVertexPosition(id,new T.Vector3()));
 }
 const opened=sample(false),gripped=sample(true);
 for(let i=0;i<opened.length;i++)assert.ok(opened[i].distanceTo(gripped[i])>.001);
 art.setAppearance(DEFAULT_PROFILE);
 assert.ok(!female.visible&&male.visible);
});
