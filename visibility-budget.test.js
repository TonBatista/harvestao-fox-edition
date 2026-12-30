import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {boundAnimal,groundPatches} from './visibility-budget.js';

test('Vegetação setorizada mantém as matrizes, cores e recursos sem alterar o bosque',()=>{
 const src=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),500);
 src.name='Bosque';
 for(let i=0;i<src.count;i++){
  src.setMatrixAt(i,new T.Matrix4().makeTranslation(i/10-25,0,0));
  src.setColorAt(i,new T.Color(i/500,.25,.5));
 }
 assert.equal(groundPatches(src)[0],src);
 src.name='farm-meadow';
 const patches=groundPatches(src);
 assert.equal(patches.length,6);
 const indices=new Set(),matrix=new T.Matrix4(),color=new T.Color();
 for(const p of patches){
  assert.equal(p.geometry,src.geometry);assert.equal(p.material,src.material);
  for(let i=0;i<p.count;i++){
   p.getMatrixAt(i,matrix);p.getColorAt(i,color);
   const j=Math.round(10*(matrix.elements[12]+25));
   assert.ok(Math.abs(color.r-j/500)<1e-6);
   indices.add(j);
  }
 }
 assert.equal(indices.size,500);
});

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
test('Enquadramento conservador contém as poses dos GLBs da fazenda',async()=>{
 for(const file of ['Cavalo_Haras_Unificado','Vaca_Magnific_Cauda_Centro','Ovelha_Magnific_Tosa','Boi_Magnific_Rig','Ourico_Magnific_Rig','Vila_Santa_Cruz_Ave_Leve']){
  const {scene,animations}=await new GLTFLoader().parseAsync(fs.readFileSync(new URL('./'+file+'.glb',import.meta.url)).buffer,'');
  boundAnimal(scene);
  const mixer=new T.AnimationMixer(scene),point=new T.Vector3();
  let samples=0;
  for(const clip of animations){
   const action=mixer.clipAction(clip).play();
   for(const t of [0,.25,.5,.75]){
    mixer.setTime(clip.duration*t);scene.updateMatrixWorld(true);
    scene.traverse(o=>{
     if(!o.isSkinnedMesh)return;
     assert.ok(o.frustumCulled&&o.boundingSphere);
     for(let i=0;i<o.geometry.attributes.position.count;i+=11){
      o.getVertexPosition(i,point);samples++;
      assert.ok(o.boundingSphere.containsPoint(point),file+' '+clip.name);
     }
    });
   }
   action.stop();
  }
  assert.ok(samples>0,file);
 }
});
