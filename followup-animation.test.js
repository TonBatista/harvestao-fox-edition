import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {makeTonGeometry,installTonFarmer} from './farmer-ton/avatar.js';
import {BONES} from './farmer-ton/weights.js';
import {horseModel,saddleDriverPose,HORSE_SEAT,OWNED_HORSE_SCALE} from './horse-cart.js';
import {createCompanionDog} from './companion-dog.js';
import {DEFAULT_PROFILE} from './profile-rules.js';

function weightedVertex(mesh,bone,test=()=>true){
 const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
 for(let i=0;i<skinIndex.count;i++)for(let j=0;j<4;j++)if(skinIndex.getComponent(i,j)===bone&&skinWeight.getComponent(i,j)>.68&&test(position,i))return i;
}
const point=(mesh,i)=>mesh.applyBoneTransform(i,new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i));
test('rig novo move os vértices das duas mãos sem mexer na pose de repouso',()=>{
 const farmer=new T.Group(),body=new T.Group(),head=new T.Group(),arms=[new T.Group(),new T.Group()],legs=[new T.Group(),new T.Group()],knees=[new T.Group(),new T.Group()],feet=[new T.Group(),new T.Group()];farmer.add(body);
 const legacy={farmer,body,head,arms,legs,knees,feet,appearance:DEFAULT_PROFILE,setAppearance:()=>{}};
 const art=installTonFarmer(legacy,{geometry:makeTonGeometry(),material:new T.MeshBasicMaterial()});
 const mesh=farmer.getObjectByName('Malha enviada pelo Ton');
 art.syncTonPose(false,null,{time:0,motion:1,gait:0});farmer.updateMatrixWorld(true);
 const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
 const ids=[BONES.leftHand,BONES.rightHand].map(b=>Array.from({length:position.count},(_,i)=>i).filter(i=>
  Array.from({length:4},(_,j)=>j).some(j=>skinIndex.getComponent(i,j)===b&&skinWeight.getComponent(i,j)>.68)));
 assert.ok(ids.every(group=>group.length>=8));
 const rest=ids.map(group=>group.map(i=>point(mesh,i)));
 art.syncTonPose(false,null,{time:.9,motion:1,gait:1.57});farmer.updateMatrixWorld(true);
 ids.forEach((group,j)=>assert.ok(group.filter((i,k)=>point(mesh,i).distanceTo(rest[j][k])>.008).length>6));
 for(let i=0;i<mesh.geometry.attributes.skinWeight.count;i++){const a=mesh.geometry.attributes.skinWeight;assert.ok(Math.abs(a.getX(i)+a.getY(i)+a.getZ(i)+a.getW(i)-1)<1e-6);}
});
test('sela sobre dorso e quadril fica apoiado; cabeça e cauda movem a malha, pernas seguem a curva antiga',()=>{
 const m=horseModel(OWNED_HORSE_SCALE), h=m.horse.children.find(x=>x.isSkinnedMesh),s=h.skeleton;
 assert.ok(m.horse.getObjectByName('sela-do-cavalo'));
 const result=saddleDriverPose({x:6,z:7,angle:Math.PI/2},OWNED_HORSE_SCALE,.02);
 assert.ok(result.x<6&&Math.abs(result.z-7)<1e-9);
 assert.equal(result.y+HORSE_SEAT.pelvis,HORSE_SEAT.y*OWNED_HORSE_SCALE+.02);
 const ids=[1,6].map(i=>weightedVertex(h,i,(p,j)=>i===1?p.getY(j)>2.11:p.getY(j)<.84));assert.ok(ids.every(Number.isInteger));
 m.animate(.065,0);m.root.updateMatrixWorld(true);const a=ids.map(i=>point(h,i));
 m.animate(.065,.51);m.root.updateMatrixWorld(true);ids.forEach((i,j)=>assert.ok(a[j].distanceTo(point(h,i))>.018));
 for(let i=0;i<4;i++)assert.ok(Math.abs(s.bones[i+2].rotation.x-Math.sin(.51*8+(i%2)*Math.PI+(i>1?Math.PI:0))*.55)<1e-7);
});
test('Caramelo andando alterna e levanta patas reais, não só o osso',()=>{
 const scene=new T.Scene(),dog=createCompanionDog(scene,{}),p={x:0,z:0,angle:0};
 dog.travel({player:p,area:'farm'});dog.whistle();
 const m=dog.root.getObjectByName('dog-sculpture'),ids=[3,4,5,6].map(i=>weightedVertex(m,i,(p,j)=>p.getY(j)<.095));assert.ok(ids.every(Number.isInteger));
 let min=Array(4).fill(Infinity),max=Array(4).fill(-Infinity),rotations=[];
 for(let i=0;i<140;i++){
  p.z=i*.04;dog.update(1/60,{player:p,area:'farm'});scene.updateMatrixWorld(true);
  ids.forEach((id,j)=>{const v=point(m,id);min[j]=Math.min(v.z,min[j]);max[j]=Math.max(v.z,max[j]);});
  rotations.push(m.skeleton.bones[3].rotation.x);
 }
 assert.ok(dog.status.moving&&max.every((v,i)=>v-min[i]>.12));
 assert.ok(Math.max(...rotations)>.26&&Math.min(...rotations)<-.26);
});
