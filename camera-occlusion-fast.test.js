import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {buildGarage} from './shed.js';
import {staticOccluderBounds,registerOcclusionBatch,updateStaticOcclusion,setRecordHidden,releaseStaticOcclusion,registerGroveOcclusion} from './camera-occlusion-fast.js';

const cam=new T.OrthographicCamera(-4,4,4,-4,.1,30);
cam.position.set(0,1,10);cam.lookAt(0,1,0);cam.zoom=2.7;cam.updateMatrixWorld(true);
const position=new T.Vector3(0,0,0);
function part(x,z){
 const g=new T.BoxGeometry(1,2,1);g.translate(x,1,z);
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial());mesh.updateMatrixWorld(true);
 return {mesh,bounds:staticOccluderBounds(mesh),parts:[{mesh,start:0,count:g.index.count,kind:'range'}],hidden:false};
}
test('batched index ranges hide only the blocker and restore exact original data',()=>{
 const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 const a=mesh.geometry.index.array.slice(),record={parts:[{mesh,start:0,count:6,kind:'range'}],hidden:false};
 assert.ok(setRecordHidden(record,true));assert.ok(mesh.geometry.index.array.slice(0,6).every(x=>x===a[0]));assert.deepEqual(mesh.geometry.index.array.slice(6),a.slice(6));
 assert.equal(setRecordHidden(record,true),false);assert.ok(setRecordHidden(record,false));assert.deepEqual(mesh.geometry.index.array,a);
});
test('foreground, side, rear, and zoom-out use independent visibility with no vertex attributes',()=>{
 const scene=new T.Scene(),root=new T.Group(),front=part(0,2),side=part(3,2),back=part(0,-2);
 root.add(front.mesh,side.mesh,back.mesh);scene.add(root);scene.updateMatrixWorld(true);registerOcclusionBatch(root,[front,side,back]);
 updateStaticOcclusion(scene,cam,position,.1);assert.equal(front.hidden,true);assert.equal(side.hidden,false);assert.equal(back.hidden,false);
 updateStaticOcclusion(scene,cam,position,.1,{zoom:1});assert.equal(front.hidden,false);assert.equal(Object.keys(front.mesh.geometry.attributes).length,3);releaseStaticOcclusion(root);
});
test('garage roof is independent; pillars and walls remain visible',()=>{
 const box=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m};
 const garage=buildGarage(box);garage.updateMatrixWorld(true);
 const roof=garage.children.find(x=>x.userData.cameraOcclusionRoof);assert.ok(roof);assert.equal(staticOccluderBounds(garage),null);assert.ok(staticOccluderBounds(roof).roof);
 assert.ok(garage.children.some(x=>x.isMesh&&x.position.y===1.46));assert.ok(roof.children.every(x=>x.position.y>3));
 const scene=new T.Scene(),root=new T.Group();scene.add(root);const b=staticOccluderBounds(roof);root.add(roof);
 const record={bounds:b,parts:[{mesh:roof,kind:'visible'}]};registerOcclusionBatch(root,[record]);
 updateStaticOcclusion(scene,cam,new T.Vector3(0,0,0),.1,{zoom:1});assert.equal(roof.visible,false);
 updateStaticOcclusion(scene,cam,new T.Vector3(10,0,10),.1,{zoom:1});assert.equal(roof.visible,true);releaseStaticOcclusion(root);
});
test('instanced grove changes one matrix only and restores it intact',()=>{
 const scene=new T.Scene(),m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),2),tmp=new T.Matrix4();
 m.setMatrixAt(0,tmp.makeTranslation(0,0,2));m.setMatrixAt(1,tmp.makeTranslation(8,0,2));m.computeBoundingSphere();scene.add(m);scene.updateMatrixWorld(true);
 const a=m.instanceMatrix.array.slice();registerGroveOcclusion(m);updateStaticOcclusion(scene,cam,position,.1,{zoom:2.7});
 assert.equal(m.instanceMatrix.array[0],0);assert.deepEqual(m.instanceMatrix.array.slice(16),a.slice(16));
 updateStaticOcclusion(scene,cam,position,.1,{zoom:1});assert.deepEqual(m.instanceMatrix.array,a);releaseStaticOcclusion(m);
});
