import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {horseVisual} from './animal-visuals.js';
import {HORSE_MANES,HORSE_COATS} from './horse-appearance.js';
const bytes=fs.readFileSync(new URL('./Canela08.glb',import.meta.url));
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:128,height:128,close(){}});
const src=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const root=new T.Group(),av=horseVisual(root,new T.Group(),async()=>src,()=>({}));await av.request()
const m=av.model.getObjectByName('Canela'),pt=new T.Vector3(),pos=m.geometry.attributes.position
for(let leg=0;leg<4;leg++){
let sole=[];for(let i=0;i<pos.count;i++)if(pos.getY(i)<.018&&(pos.getX(i)>0)===(leg%2===0)&&(pos.getZ(i)>0)===(leg<2))sole.push(i)
let t=0;
for(let pace of [1,2,3]){
 let prev=null,drift=[],dt=1/120,ds=[0,1.1,2.8,4.6][pace]*dt
 for(let i=0;i<420;i++){
 av.update(dt,t+=dt,null,{moving:true,pace,scale:.7,travel:ds},{air:0});root.updateMatrixWorld(true)
 // FR_E, FR_D, TR_E, TR_D na ordem de contato das curvas do Estudo 04.
 const phase=(av.model.userData.stridePhase+1-[[.25,.75,0,.5],[.5,0,0,.5],[.34,.50,0,.156]][pace-1][leg])%1,hold=[0,.55,.404,.262][pace]
 let z=0,y=1
 for(let k of sole){m.getVertexPosition(k,pt).applyMatrix4(m.matrixWorld);z+=pt.z;y=Math.min(y,pt.y)}
 z=z*.7/sole.length+ds*i
 if(i>120&&phase>.02&&phase<hold-.02&&y<.035){
 if(prev!==null)drift.push(Math.abs(prev-z));prev=z
 }else prev=null
 }
 console.log('leg',leg,'pace',pace,'frames',drift.length,'drift/advance',drift.reduce((a,b)=>a+b,0)/(ds*drift.length))
 assert.ok(drift.length>30&&Math.max(...drift)<ds*.08)
}
}
