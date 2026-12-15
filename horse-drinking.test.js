import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {collisionField} from './vehicle-collisions.js';
import {horseModel} from './horse-cart.js';
import {horseFootprint} from './horse-movement.js';
import {createHorseDrink,createHorseDrinkVisual,horseDrinkingField,planHorseDrink} from './horse-drinking.js';
const fp=p=>horseFootprint(p,.70),bounds=[-12,12,-12,12],clear=()=>collisionField([],bounds);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const at=(p,x,z)=>({x:p.x+Math.cos(p.angle)*x+Math.sin(p.angle)*z,z:p.z-Math.sin(p.angle)*x+Math.cos(p.angle)*z});
test('finds the long side of the real moved and rotated trough',()=>{
 const water={x:2.5,z:-1,angle:Math.PI/2},start={x:-5,z:2,angle:0};
 const far=at(water,0,1.7),solids=[{...far,r:.66}];
 const fieldAt=()=>collisionField(solids,bounds),p=planHorseDrink(start,water,fieldAt,fp);
 assert.ok(p&&p.path.length>=2);
 assert.ok(angle(p.goal.angle,Math.PI/2)<.001); // positive local-z approach is blocked.
 assert.ok(dist(p.muzzle,water)<.36);
 assert.ok(Math.abs(dist(p.goal,water)-1.1)<.04);
 assert.ok(horseDrinkingField(fieldAt(),water).allows(fp(p.goal),[]));
 assert.ok(!collisionField([{...water,w:1.62,d:.82}],bounds).allows(fp(p.goal),[]));
});
test('walks around solid scenery at walking speed, lowers head, sips and resumes control without teleport',()=>{
 const water={x:0,z:0,angle:.23},h={x:3.1,z:6.8,angle:-1},player={x:-8,z:8};
 const fence={x:1.55,z:4,w:2.8,d:.20},fieldAt=()=>collisionField([fence],bounds);
 const c=createHorseDrink({initialDelay:0,random:()=>.4});
 const stages=new Set(),movement=[],depths=[];
 for(let i=0;i<2100;i++){
  const old={...h},sample=c.update(.035,h,{water,fieldAt,footprint:fp,player});
  assert.ok(fieldAt().allows(fp(h),fp(old),{strict:true}),'ordinary obstacle collision is unchanged');
  assert.ok(horseDrinkingField(fieldAt(),water).allows(fp(h),fp(old),{strict:true}),'legs and chest never enter the trough');
  assert.ok(dist(h,old)<=.039,'steps are physically walked, not a position jump');
  if(sample){stages.add(sample.stage);if(sample.moving)movement.push(sample);if(sample.lower!==undefined)depths.push(sample.lower);}
  if(stages.has('raise')&&c.stage==='idle')break;
 }
 assert.ok(movement.length>40&&movement.every(x=>x.walking));
 for(const stage of ['walk','lower','sip','raise'])assert.ok(stages.has(stage),stage);
 assert.ok(depths[2]>0&&depths[2]<.2&&Math.max(...depths)===1&&depths.at(-1)<.03);
 assert.equal(c.stage,'idle');
});
test('repositioning the trough invalidates the route; mounting or whistling cancels it',()=>{
 const c=createHorseDrink({initialDelay:0,random:()=>0}),h={x:-3,z:-4,angle:.28},water={x:0,z:0,angle:0};
 const opt={water,fieldAt:clear,footprint:fp};
 assert.ok(c.update(.035,h,opt));
 const before={...h};
 assert.equal(c.update(.035,h,{...opt,water:{...water,angle:Math.PI/2}}),null);
 assert.equal(c.stage,'idle');assert.deepEqual(h,before);
 for(let i=0;i<62;i++)c.update(.035,h,{...opt,eligible:false});
 assert.equal(c.stage,'idle');
 for(let i=0;i<60;i++)c.update(.035,h,opt);
 assert.ok(c.stage==='walk'||c.stage==='align');
 c.stop(14);
 assert.equal(c.update(.035,h,opt),null);
});
test('sipping lowers the actual rig pivot and reveals only short-lived water ripples',()=>{
 const scene=new T.Scene(),head=new T.Bone();head.position.set(0,1.586,.497);
 const v=createHorseDrinkVisual(scene,head);
 v.update({stage:'sip',lower:1,sip:0,muzzle:{x:2,z:3},time:.55});
 assert.ok(head.rotation.x>.80&&head.position.y<1.34&&head.position.z>.70);
 assert.ok(scene.children.every(m=>m.visible&&m.position.x===2&&m.position.z===3&&m.position.y>.38));
 v.update(null);
 assert.equal(head.position.y,1.586);
 assert.ok(scene.children.every(m=>!m.visible));
});

test('section of the skinned muzzle reaches just above the real water plane',()=>{
 const scene=new T.Scene(),art=horseModel(.70);scene.add(art.root);
 const view=createHorseDrinkVisual(scene,art.head),skin=art.horse.children.find(x=>x.isSkinnedMesh);
 view.update({stage:'sip',lower:1,sip:0,muzzle:{x:0,z:.95},time:.3});
 art.root.updateMatrixWorld(true);skin.skeleton.update();
 const p=new T.Vector3(),pos=skin.geometry.getAttribute('position');let lowest=Infinity,location=null;
 for(let i=0;i<pos.count;i++){
  p.fromBufferAttribute(pos,i);
  if(Math.abs(p.x)>=.10||p.z<=1.40||p.y>=1.63)continue;
  skin.applyBoneTransform(i,p);skin.localToWorld(p);
  if(p.y<lowest){lowest=p.y;location=p.clone();}
 }
 assert.ok(lowest>=.386&&lowest<.425,`muzzle height: ${lowest}`);
 assert.ok(location.z>.83&&location.z<1.34,`muzzle reaches the trough: ${location.z}`);
});
