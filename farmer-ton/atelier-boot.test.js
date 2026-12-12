import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tailorAtelierBoot} from './atelier-boot.js';
import * as T from '../three.module.js';

const norm=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[ ._\u2022\u0007]/g,'');
function fromGLB(data,model,accessor){
 const a=model.accessors[accessor],view=model.bufferViews[a.bufferView];
 assert.ok(!view.byteStride,'Test expects exported GLBs with packed attributes');
 const offset=data.byteOffset+28+data.readUInt32LE(12)+(view.byteOffset||0)+(a.byteOffset||0);
 const type=({5121:Uint8Array,5123:Uint16Array,5126:Float32Array})[a.componentType],size=({VEC3:3,VEC4:4})[a.type];
 return new T.BufferAttribute(new type(data.buffer,offset,a.count*size).slice(),size,a.normalized);
}
for(const avatar of ['Fazendeiro','Fazendeira'])for(const outfit of ['Verao','Inverno','Chuva','Exploracao'])test(avatar+' '+outfit+' anchors soles to the foot and bends cuffs with the shin',()=>{
 const data=readFileSync(new URL('./atelier-assets/'+avatar+'_'+outfit+'.glb',import.meta.url));
 const model=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
 const node=model.nodes.find(n=>n.mesh!==undefined&&/botas|galochas/.test(norm(n.name)));
 assert.ok(node);
 const bones=model.skins[node.skin].joints.map(index=>{const bone=new T.Bone();bone.name=model.nodes[index].name;return bone;});
 let sole=0,cuff=0,shortening=0;
 for(const primitive of model.meshes[node.mesh].primitives){
  const g=new T.BufferGeometry();
  for(const [label,key] of Object.entries({position:'POSITION',normal:'NORMAL',skinIndex:'JOINTS_0',skinWeight:'WEIGHTS_0'})){
   if(primitive.attributes[key]!==undefined)g.setAttribute(label,fromGLB(data,model,primitive.attributes[key]));
  }
  const {position:p,skinWeight:w,skinIndex:j}=g.attributes;
  const old=p.clone(),boot=new T.SkinnedMesh(g);boot.skeleton=new T.Skeleton(bones);
  assert.equal(tailorAtelierBoot(boot,norm(avatar[0]+'.Traje original do anexo')),false);
  assert.deepEqual(old.array,p.array);
  assert.equal(tailorAtelierBoot(boot,norm(node.name)),true);
  for(let i=0;i<p.count;i++){
   const y=old.getY(i),z=old.getZ(i);
   assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);
   assert.ok(p.getY(i)<=y+1e-6);assert.equal(p.getX(i),old.getX(i));assert.equal(p.getZ(i),z);
   if(y<=.108||y<=.145&&z>=.188){assert.equal(p.getY(i),y);assert.equal(w.getX(i),1);sole++;}
   if(y>=.168){
    assert.ok(w.getY(i)>.999);
    assert.equal(bones[j.getY(i)].name,bones[j.getX(i)].name.replace('Pé','Joelho'));
    shortening=Math.max(shortening,y-p.getY(i));cuff++;
   }
  }
 }
 assert.ok(sole>400&&cuff>50&&shortening>=.007&&shortening<.024,{sole,cuff,shortening});
});
