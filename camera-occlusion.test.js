import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {occluderBounds,occlusionMaterial,occludeTreeInstances,updateCameraOcclusion,currentCameraOcclusion,treeBounds} from './camera-occlusion.js';

test('obstacles receive individual bounds but terrain, grass and flat ground do not',()=>{
 const group=new T.Group();
 const trunk=new T.Mesh(new T.BoxGeometry(.3,3,.3),new T.MeshStandardMaterial());trunk.position.y=1.5;group.add(trunk);
 const crown=new T.Mesh(new T.SphereGeometry(1),new T.MeshStandardMaterial());crown.position.y=3;group.add(crown);
 group.position.set(5,2,3);group.updateMatrixWorld(true);
 const b=occluderBounds(group);assert.ok(b);assert.equal(b.center.x,5);assert.equal(b.center.y,4);assert.equal(b.half.y,2);
 const ground=new T.Mesh(new T.BoxGeometry(48,.24,52),new T.MeshStandardMaterial());assert.equal(occluderBounds(ground),null);
 const relief=new T.Mesh(new T.BoxGeometry(3,2,3),new T.MeshStandardMaterial());relief.userData.reliefSurface=true;assert.equal(occluderBounds(relief),null);
 const water=new T.Mesh(new T.BoxGeometry(2,1,2),new T.MeshStandardMaterial());water.material.userData.seasonSurface='water';assert.equal(occluderBounds(water),null);
});
test('zoom strength is gradual, resets, and follows actual position',()=>{
 const camera=new T.OrthographicCamera(),p=new T.Vector3(4,2,-6);
 camera.zoom=1;updateCameraOcclusion(camera,p);assert.equal(currentCameraOcclusion().strength,0);
 camera.zoom=1.3;updateCameraOcclusion(camera,p);assert.ok(currentCameraOcclusion().strength>0&&currentCameraOcclusion().strength<1);
 camera.zoom=2;updateCameraOcclusion(camera,p);assert.equal(currentCameraOcclusion().strength,1);assert.deepEqual(currentCameraOcclusion().target,new T.Vector3(4,2.85,-6));
 updateCameraOcclusion(camera,p,{enabled:false});assert.equal(currentCameraOcclusion().strength,0);
});
test('shared materials retain prior shader hooks and instances have per-tree data',()=>{
 const base=new T.MeshStandardMaterial();base.onBeforeCompile=s=>s.uniforms.prior={value:7};base.customProgramCacheKey=()=> 'prior';
 const decorated=occlusionMaterial(base);assert.equal(occlusionMaterial(base),decorated);assert.notEqual(base,decorated);
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <alphatest_fragment>'};decorated.onBeforeCompile(shader);
 assert.equal(shader.uniforms.prior.value,7);assert.ok(shader.uniforms.foxOcclusionTarget);assert.match(shader.vertexShader,/instanceMatrix/);assert.match(shader.fragmentShader,/discard/);
 const inst=new T.InstancedMesh(new T.BoxGeometry(),base,2);occludeTreeInstances(inst,[treeBounds(2,0,3,1),treeBounds(-4,0,3,1)]);
 const center=inst.geometry.getAttribute('foxOccluderCenter');assert.equal(center.count,2);assert.equal(center.getX(0),2);assert.equal(center.getX(1),-4);
});
