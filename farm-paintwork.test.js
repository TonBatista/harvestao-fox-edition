import * as T from './three.module.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {farmPaintStrokes,farmPaintVariantAt,finishFarmStructurePaint} from './farm-paintwork.js';
const ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
test('wood and shingles have stable, distinct painted variants',()=>{
 for(const k of ['wood','roof','stone','leaf']){
  assert.deepEqual(farmPaintStrokes(k,2),farmPaintStrokes(k,2));
  assert.notDeepEqual(farmPaintStrokes(k,2),farmPaintStrokes(k,3));
 }
 assert.ok(new Set(Array.from({length:40},(_,i)=>farmPaintVariantAt(i*.43,3.5,8,6))).size>=5);
});
test('atlas changes UVs per piece without adding material batches or editing source geometry',()=>{
 const root=new T.Group(),material=new T.MeshStandardMaterial(), g=new T.BoxGeometry(),uv=g.attributes.uv.array.slice();
 material.userData.seasonSurface='roof';
 for(let i=0;i<9;i++){const part=new T.Mesh(g,material);part.position.set(i*.43,3.5,8);root.add(part);}
 finishFarmStructurePaint(root);
 assert.equal(new Set(root.children.map(c=>c.material)).size,1);
 assert.ok(new Set(root.children.map(c=>c.geometry)).size>3);
 assert.deepEqual(g.attributes.uv.array,uv);
 for(const {geometry} of root.children)for(const v of geometry.attributes.uv.array)assert.ok(v>0&&v<1);
 assert.equal(root.children[0].material.userData.seasonSurface,'roof');
});

test('foundation dressing stays outside front door path and all three batches are scenery only',async()=>{
 const {addFarmFoundationPatches}=await import('./farm-paintwork.js');
 const root=new T.Group(),mx=new T.Matrix4(),point=new T.Vector3();
 addFarmFoundationPatches(root,4.5,3.6);assert.equal(root.children.length,3);
 for(const m of root.children){assert.ok(m.isInstancedMesh);assert.equal(m.castShadow,false);for(let i=0;i<m.count;i++){m.getMatrixAt(i,mx);point.setFromMatrixPosition(mx);assert.ok(Math.abs(point.x)>1.3);assert.ok(point.z>1.8);}}
});
