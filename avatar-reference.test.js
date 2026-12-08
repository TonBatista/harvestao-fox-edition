import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {referenceGeometry,referenceSkinWeights,registerReferenceHero,supportsReferenceProfile} from './avatar-reference.js';
test('avatar is a single closed indexed mesh in the gameplay scale, with finite normalized weights',()=>{
 const g=referenceGeometry(),p=g.attributes.position,i=g.index.array,c=g.attributes.skinWeight,n=g.attributes.normal;
 assert.ok(p.count>1500&&p.count<24000);
 const edges=new Map();
 for(let j=0;j<i.length;j+=3)for(const [a,b] of [[i[j],i[j+1]],[i[j+1],i[j+2]],[i[j+2],i[j]]]){
  const k=Math.min(a,b)*p.count+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);
 }
 assert.ok(new Set(edges.values()).size===1&&edges.values().next().value===2);
 g.computeBoundingBox();assert.ok(g.boundingBox.min.y>=0&&g.boundingBox.max.y>1.8&&g.boundingBox.max.y<2.1);
 assert.equal(n.count,p.count);
 for(let j=0;j<c.count;j++){assert.ok(Math.abs(c.getX(j)+c.getY(j)+c.getZ(j)+c.getW(j)-1)<2e-6);assert.ok(Number.isFinite(p.getY(j)));}
 assert.equal(referenceSkinWeights(0,1.74,0)[0][0],1);
 assert.equal(referenceSkinWeights(.25,.035,0)[0][0],9);
});
test('reference look comes on after texture load, uses animated bones, and preserves outfits and hand-held tools',async()=>{
 globalThis.window={};globalThis.Image=class{};
 globalThis.document={createElementNS(){const handlers={};return {addEventListener:(k,v)=>handlers[k]=v,removeEventListener(){},set src(_){queueMicrotask(()=>handlers.load?.())}}}};
 const G=()=>new T.Group(),farmer=G(),body=G(),head=G();farmer.add(body);body.add(head);head.position.y=1.30;
 const arms=[G(),G()],legs=[G(),G()],knees=[G(),G()],feet=[G(),G()];for(let j=0;j<2;j++){arms[j].position.set(j?.288:-.288,.914,0);legs[j].position.set(j?.155:-.155,.49,0);knees[j].position.y=-.22;feet[j].position.y=-.21;body.add(arms[j],legs[j]);legs[j].add(knees[j]);knees[j].add(feet[j]);}
 const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());body.add(mesh);
 const set=registerReferenceHero({farmer,body,head,arms,legs,knees,feet},{hat:'cap',outfit:'overalls'});
 const carried=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());arms[1].add(carried);
 assert.ok(mesh.visible);await new Promise(r=>setTimeout(r,0));
 const skin=farmer.getObjectByName('fazendeiro-da-referencia');
 assert.ok(skin.isSkinnedMesh&&skin.visible&&!mesh.visible&&carried.visible);
 const p=skin.geometry.attributes.position;let vertex=0;
 for(let j=0;j<p.count;j++)if(p.getY(j)<.13&&p.getX(j)>.16){vertex=j;break;}
 const before=skin.getVertexPosition(vertex,new T.Vector3());
 legs[1].rotation.x=.62;knees[1].rotation.x=.23;farmer.updateWorldMatrix(true,true);skin.skeleton.update();
 const after=skin.getVertexPosition(vertex,new T.Vector3());assert.ok(before.distanceTo(after)>.13);
 const shader={uniforms:{},vertexShader:'#include <uv_pars_vertex>\n#include <uv_vertex>',fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>\n#include <emissivemap_fragment>'};skin.material.onBeforeCompile(shader);
 assert.ok(shader.uniforms.heroReferenceAtlas.value.isTexture);assert.match(shader.fragmentShader,/refPigment/);
 set({hat:'straw',outfit:'overalls'});assert.ok(!skin.visible&&mesh.visible&&carried.visible);
 set({hat:'cap',outfit:'overalls',clothesColor:'#35597b'});assert.ok(skin.visible);assert.notEqual(shader.uniforms.heroOverallsTint.value.x,1);
 assert.equal(supportsReferenceProfile({sex:'female',hat:'cap',outfit:'dress'}),false);
});
