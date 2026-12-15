import * as T from '../three.module.js';
import {GLTFLoader} from '../farmer-ton/vendor/GLTFLoader.js';
import {presets} from './presets.js';
import {residentPortrait} from '../resident-portraits.js';
export {presets};
export const retrato=id=>residentPortrait(presets[id].name);
const available=new Set(Object.keys(presets));
const norm=n=>n.normalize('NFD').replace(/[\u0300-\u036f_ .]/g,'').toLowerCase();
let source,refs=0;
function load(){
 if(!source)source=new GLTFLoader().loadAsync(new URL('./Nucleo.glb',import.meta.url).href)
  .then(({scene})=>scene).catch(err=>{source=null;throw err});
 return source;
}
function select(o,cfg){
 const {slot,variant}=o.userData;
 if(!slot||slot==='base')return true;
 return slot==='accessory'?cfg.accessory.includes(variant):cfg[slot]===variant;
}
export async function instantiate(id, colorOverride=null){
 if(!available.has(id))throw Error('ID fora do piloto');
 const cfg={...presets[id],colors:colorOverride||presets[id].colors},template=await load(),root=template.clone(true),map=new Map();
 function pair(a,b){
  map.set(a,b);
  for(let i=0;i<a.children.length;i++)pair(a.children[i],b.children[i]);
 }
 pair(template,root);
 const materials=new Map();
 const color=m=>{
  if(!Object.hasOwn(cfg.colors,m.name))return m;
  if(!materials.has(m)){
   const local=m.clone();local.color.set(cfg.colors[m.name]);
   if(m.name==='Groom'||m.name==='Skin'){local.emissive.copy(local.color);local.emissiveIntensity=.105}
   materials.set(m,local);
  }
  return materials.get(m);
 };
 let skeleton;
 for(const [src,o] of map){
  if(!select(src,cfg)){o.removeFromParent();continue}
  if(!o.isSkinnedMesh)continue;
  const sk=src.skeleton;
  skeleton??=new T.Skeleton(sk.bones.map(b=>map.get(b)),sk.boneInverses.map(b=>b.clone()));
  if(sk.bones.some((b,i)=>skeleton.bones[i]!==map.get(b)))throw Error('Paleta de ossos incompatível');
  o.skeleton=skeleton;
  o.material=Array.isArray(src.material)?src.material.map(color):color(src.material);
  o.geometry.userData.shared=true;o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;
  if(o.morphTargetInfluences){
   o.morphTargetInfluences=src.morphTargetInfluences.slice();
   for(const [name,idx] of Object.entries(o.morphTargetDictionary))o.morphTargetInfluences[idx]=cfg.morph[name]??0;
  }
 }
 if(!skeleton||skeleton.bones.length!==24)throw Error('O piloto requer os 24 ossos do Ateliê');
 map.clear();root.updateMatrixWorld(true);
 const binds=new Map();
 for(const b of skeleton.bones){
  const axis=b.getWorldQuaternion(new T.Quaternion());
  binds.set(norm(b.name),{b,rest:b.quaternion.clone(),axis,inv:axis.clone().invert()});
 }
 const q=new T.Quaternion(),e=new T.Euler();
 // The same conversion as the atelier, from game axes to GLB bind axes.
 function joint(key,x,y=0,z=0){
  const {b,rest,axis,inv}=binds.get(key);
  q.setFromEuler(e.set(x,y,z));b.quaternion.copy(rest).multiply(inv).multiply(q).multiply(axis);
 }
 const state={id,time:0,phase:0,yaw:0};
 const pivot=new T.Group();pivot.name='npc-'+id;pivot.add(root);pivot.scale.setScalar(.82*cfg.scale);
 // Calibrate the floor against the two skinned soles in the bind pose.
 const soles=[],inv=new T.Matrix4(),point=new T.Vector3();
 root.traverse(o=>{
  if(!o.isSkinnedMesh||o.material?.name!=='Sola')return;
  const p=o.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){
   if(p.getY(i)<.009)soles.push([o,i]);
  }
 });
 function plant(){
  // SkinnedMesh updates bindMatrixInverse only on updateMatrixWorld.
  pivot.updateWorldMatrix(true,false);
  root.updateMatrixWorld(true);
  inv.copy(pivot.matrixWorld).invert();
  let y=Infinity;
  for(const [o,i] of soles){
   o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
   if(point.y<y)y=point.y;
  }
  if(Number.isFinite(y))root.position.y=-y;
 }
 function update(dt,speed=0,yaw=state.yaw){
  state.time+=dt;state.yaw=pivot.rotation.y=yaw;
  const m=Math.min(1,Math.abs(speed)/1.65);
  state.phase+=speed*dt*5.6;
  const stride=Math.sin(state.phase)*m;
  root.position.y=0;
  joint('cabeca',.024*Math.sin(state.time*2),-.065*stride,.02*Math.sin(state.time));
  for(const dir of [-1,1]){
   const a=stride*dir,knee=.08+.47*Math.max(0,a);
   joint('quadril'+dir,-.385*a-knee*.29);
   joint('joelho'+dir,knee);joint('apoiodojoelho'+dir,knee*.5);
   joint('pe'+dir,-.3*knee);
   const swing=.30*a-.08,elbow=-.16-.23*Math.max(0,-a);
   joint('braco'+dir,swing,0,-dir*.42);
   joint('apoiodoombro'+dir,swing*.51,0,-dir*.214);
   joint('antebraco'+dir,elbow,0,-dir*.046);
   joint('apoiodocotovelo'+dir,elbow*.5,0,-dir*.023);
  }
  plant();
 }
 update(0);refs++;
 let disposed=false;
 function dispose(){
  if(disposed)return;
  pivot.removeFromParent();skeleton.dispose();
  for(const mat of materials.values())mat.dispose();
  disposed=true;refs--;
 }
 const parts=[];
 root.traverse(o=>{if(o.isSkinnedMesh)parts.push({o});});
 function applyColors(overrides){
  if(!overrides)return;
  for(const {o} of parts)for(const m of [o.material].flat())if(Object.hasOwn(overrides,m.name)&&materialsHas(m)){
   m.color.set(overrides[m.name]);
   if(m.name==='Skin'||m.name==='Groom')m.emissive.copy(m.color);
  }
 }
 function materialsHas(m){for(const material of materials.values())if(m===material)return true;return false;}
 return {root:pivot,state,skeleton,update,dispose,parts,applyColors,solePoints:soles.length};
}

// Explicit teardown for leaving the test environment. Individual NPCs
// never release the meshes or texture sources shared by the others.
export async function unload(){
 if(refs||!source)return false;
 const pending=source,t=await pending;
 if(refs||source!==pending)return false;
 const gpu=new Set();
 t.traverse(o=>{
  if(!o.isMesh)return;
  gpu.add(o.geometry);if(o.skeleton)gpu.add(o.skeleton);
  for(const m of [o.material].flat()){
   gpu.add(m);for(const v of Object.values(m))if(v?.isTexture)gpu.add(v);
  }
 });
 for(const v of gpu){v.dispose();if(v.isTexture)v.source?.data?.close?.()}
 source=null;return true;
}
