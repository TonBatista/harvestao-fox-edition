import * as T from './three.module.js';
import {HORSE_MANES,HORSE_COATS,horseAppearance} from './horse-appearance.js?v=0.61.22';
const palettes=new WeakMap(),prepared=new WeakSet();
function prepareHair(mesh){
 const g=mesh.geometry;if(prepared.has(g))return;prepared.add(g);
 const ids=mesh.skeleton.bones.map(b=>/^(crina|franja|cauda)/.test(b.name)),j=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight'),mask=new Float32Array(j.count);
 for(let i=0;i<j.count;i++){let n=0;for(let k=0;k<4;k++){const a=j.array[i*4+k];if(ids[a])n+=w.array[i*4+k]}mask[i]=T.MathUtils.smoothstep(n,.06,.62)}
 g.setAttribute('horseHair',new T.BufferAttribute(mask,1));
}
function palette(original,coat){
 if(coat.id==='canela')return original;
 let variants=palettes.get(original);if(!variants)palettes.set(original,variants=new Map());if(variants.has(coat.id))return variants.get(coat.id);
 const mat=original.clone(),body=new T.Color(coat.body),hair=new T.Color(coat.hair);
 mat.onBeforeCompile=shader=>{
  shader.uniforms.horseCoat={value:body};shader.uniforms.horseMane={value:hair};
  shader.vertexShader='attribute float horseHair; varying float vHorseHair;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHorseHair=horseHair;');
  shader.fragmentShader='uniform vec3 horseCoat; uniform vec3 horseMane; varying float vHorseHair;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 tex=diffuseColor.rgb;float lum=dot(tex,vec3(.2126,.7152,.0722));
   float hairMask=smoothstep(.08,.9,vHorseHair);
   float tone=.39+1.25*sqrt(max(lum,0.));
   // Retain eyes, nostrils and other dark painted markings.
   float painted=smoothstep(.026,.105,lum);
   vec3 bodyPaint=horseCoat*tone;
   vec3 manePaint=horseMane*tone;
   diffuseColor.rgb=mix(mix(tex,bodyPaint,painted*.88),mix(tex,manePaint,.92),hairMask);
  `);
 };
 mat.customProgramCacheKey=()=> 'haras-pelagem-v1';mat.needsUpdate=true;variants.set(coat.id,mat);return mat;
}
export function horseLook(model){
 let mesh;model.traverse(o=>{if(o.isSkinnedMesh&&o.morphTargetInfluences?.length)mesh=o});
 if(!mesh)return ()=>{};prepareHair(mesh);const original=mesh.material;let last='';
 return appearance=>{
  const a=horseAppearance(appearance),key=a.mane+'/'+a.coat;if(key===last)return;last=key;
  mesh.morphTargetInfluences.fill(0);const style=HORSE_MANES.find(x=>x.id===a.mane),i=mesh.morphTargetDictionary[style.morph];if(Number.isInteger(i))mesh.morphTargetInfluences[i]=1;
  mesh.material=palette(original,HORSE_COATS.find(x=>x.id===a.coat));
 };
}
