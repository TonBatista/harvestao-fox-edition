import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createKit} from './region-kit.js?v=0.55.2';
import {dressCoop,COOP_WINDOW_X,finishCoopChest,coopNest} from './coop-look.js';
import {dressFarmReference,farmDaylight,coopDaylight,fieldEdgeAt} from './farm-lookdev.js';
const ctx={};
for(const k of ['save','restore','translate','scale','rotate','transform','fillRect','strokeRect','fill','stroke','beginPath','closePath','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','ellipse','arc','clearRect'])ctx[k]=()=>{};
ctx.createRadialGradient=ctx.createLinearGradient=()=>({addColorStop(){}});
ctx.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
ctx.putImageData=()=>{};
globalThis.document={createElement(){return{width:0,height:0,getContext:()=>ctx}}};
const named=(p,name)=>{const out=[];p.traverse(o=>{if(o.name===name)out.push(o)});return out};
test('light style follows both exact window anchors and adapts to cloud/rain/night without creating gameplay',()=>{
 const k=createKit();dressCoop(k);assert.equal(k.colliders.length,0);assert.equal(k.interactions.length,0);assert.equal(k.portals.length,0);
 const pair=named(k.root,'coop-window-soft-halo'),patches=named(k.root,'coop-four-panes-on-floor'),ray=named(k.root,'coop-window-shafts'),dust=named(k.root,'coop-shaft-dust');
 assert.equal(pair.length,2);assert.equal(patches.length,2);assert.equal(ray.length,2);assert.equal(dust.length,2);
 assert.deepEqual(pair.map(o=>o.position.x),COOP_WINDOW_X);
 assert.notEqual(patches[0].position.x,patches[1].position.x);
 for(const mesh of [...pair,...patches,...ray,...dust]){
  assert.equal(mesh.material.transparent,true);assert.equal(mesh.material.depthWrite,false);
  assert.ok(!mesh.castShadow);
 }
 const light=k.root.userData.coopReferenceLight;
 light(coopDaylight(720,'clear'));const day=patches[0].material.opacity;
 light(coopDaylight(720,'rain'));const rain=patches[0].material.opacity;
 light(coopDaylight(1320,'clear'));const night=patches[0].material.opacity;
 assert.ok(day>rain&&rain>night&&night>0);
 assert.equal(named(k.root,'coop-reference-floor-grit').length,1);
});
test('curved chest and extra nest hay are art-only and bounded at the existing interaction footprint',()=>{
 const k=createKit(),caseArt=new T.Group(),firstNest=new T.Group();k.fixed.add(caseArt,firstNest);
 finishCoopChest(k,caseArt);coopNest(k,firstNest,0);k.root.updateMatrixWorld(true);
 const limits=new T.Box3().setFromObject(caseArt);
 assert.ok(limits.max.y>.81&&limits.max.y<1);
 assert.ok(limits.max.x<.60&&limits.min.x>-.60);
 assert.equal(k.interactions.length,0);assert.equal(k.colliders.length,0);
 const straw=[];firstNest.traverse(o=>{if(o.isInstancedMesh)straw.push(o)});
 assert.ok(straw.some(o=>o.count===74));
});
test('crop center stays clear; only two decorative farm instances follow the field edge',()=>{
 const root=new T.Group(),opts={width:16.8,depth:19.2,centerX:4,centerZ:-7};
 const art=dressFarmReference(root,opts);assert.deepEqual(art.position.toArray(),[4,0,-7]);
 assert.equal(root.children.length,1);assert.equal(dressFarmReference(root,opts),art);
 const m=new T.Matrix4(),p=new T.Vector3();
 for(const mesh of art.children){
  assert.ok(mesh.isInstancedMesh&&mesh.count<=232);
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);p.setFromMatrixPosition(m);
   assert.ok(Math.abs(p.x)>opts.width/2-.72 || Math.abs(p.z)>opts.depth/2-.72);
   assert.ok(p.y<.06);
  }
 }
 assert.equal(fieldEdgeAt(.5,.5),1);
 assert.ok(farmDaylight(360,'clear').amber>farmDaylight(720,'clear').amber);
});
