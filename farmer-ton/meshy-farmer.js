import * as T from '../three.module.js';
import {parseHfxAvatar} from './concept-wardrobe.js?v=0610';
import {makeFootPlacement} from './foot-plant.js?v=0610';
import {DEFAULT_PROFILE} from '../profile-rules.js';
const asset=name=>new URL('./meshy-assets/fazendeira'+name,import.meta.url).href;
let pending;
const selected=p=>p.sex==='female'&&(p.outfit||'overalls')==='overalls'&&(p.hat||'cap')==='cap';
async function load(){
 if(!pending)pending=(async()=>{
  const tex=new T.TextureLoader();
  const [buffer,map,normalMap]=await Promise.all([fetch(asset('.bin')).then(r=>{if(!r.ok)throw Error('Malha indisponível');return r.arrayBuffer()}),tex.loadAsync(asset('-cor.webp')),tex.loadAsync(asset('-normal.webp'))]);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;normalMap.anisotropy=2;
  return {geo:parseHfxAvatar(buffer),map,normalMap};
 })().catch(e=>{pending=null;throw e});
 return pending;
}
function material({map,normalMap}){
 const m=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.19,.19),roughness:.90,metalness:0,side:T.DoubleSide});
 const dyes={hair:new T.Color(),cloth:new T.Color(),shirt:new T.Color(),on:new T.Vector3()};
 m.userData.dyes=dyes;
 m.customProgramCacheKey=()=> 'ton-meshy-palette-v1';
 m.onBeforeCompile=shader=>{
  shader.uniforms.foxMeshyHair={value:dyes.hair};shader.uniforms.foxMeshyCloth={value:dyes.cloth};
  shader.uniforms.foxMeshyShirt={value:dyes.shirt};shader.uniforms.foxMeshyDye={value:dyes.on};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 foxMeshyBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nfoxMeshyBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 foxMeshyBind;uniform vec3 foxMeshyHair,foxMeshyCloth,foxMeshyShirt,foxMeshyDye;
   `).replace('#include <color_fragment>',`#include <color_fragment>
    vec3 rgb=diffuseColor.rgb,p=foxMeshyBind;float l=dot(rgb,vec3(.2126,.7152,.0722));
    float purple=smoothstep(-.011,.035,rgb.b-rgb.g)*smoothstep(-.016,.004,rgb.r-rgb.g);
    float overalls=purple*smoothstep(.16,.23,p.y)*(1.0-smoothstep(.98,1.057,p.y))*foxMeshyDye.y;
    float blonde=smoothstep(.06,.18,rgb.r-rgb.b)*smoothstep(.035,.110,rgb.g-rgb.b)*(1.0-smoothstep(.16,.294,rgb.r-rgb.g));
    float hairSide=smoothstep(.134,.222,abs(p.x))+(1.0-smoothstep(.07,.219,p.z));
    float hair=blonde*clamp(hairSide,0.0,1.0)*smoothstep(1.055,1.145,p.y)*(1.0-smoothstep(1.393,1.507,p.y))*foxMeshyDye.x;
    float neutral=1.0-smoothstep(.09,.24,rgb.r-rgb.b);
    float shirt=neutral*smoothstep(.3,.54,l)*(1.0-purple)*smoothstep(.673,.72,p.y)*(1.0-smoothstep(1.017,1.081,p.y))*foxMeshyDye.z;
    diffuseColor.rgb=mix(rgb,foxMeshyCloth*clamp(l/.126,.19,1.65),overalls);
    diffuseColor.rgb=mix(diffuseColor.rgb,foxMeshyShirt*clamp(l/.56,.26,1.50),shirt);
    diffuseColor.rgb=mix(diffuseColor.rgb,foxMeshyHair*clamp(l/.43,.22,1.63),hair);
   `).replace('#include <opaque_fragment>',`outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.22,.24);
    #include <opaque_fragment>`);
 };
 return m;
}
// Artist landmarks in the imported mesh's bind space. Keeping a separate
// armature avoids distorting the supplied silhouette to fit the male body.
const points=[[0,0,0],[0,1.078,.055],[-.213,.903,.049],[.213,.903,.049],[-.140,.548,.065],[-.148,.332,.077],[-.151,.129,.064],[.140,.548,.065],[.148,.332,.077],[.151,.129,.064],[-.347,.757,.049],[.347,.757,.049],[-.148,.332,.077],[.148,.332,.077],[-.347,.757,.049],[.347,.757,.049],[-.213,.903,.049],[.213,.903,.049],[-.462,.650,.060],[.462,.650,.060],[-.501,.592,.064],[.501,.592,.064],[-.469,.619,.114],[.469,.619,.114]];
const kin=[-1,0,0,0,0,4,5,0,7,8,2,3,4,7,2,3,0,0,10,11,18,19,18,19];
export function installMeshyFarmer(group,skeleton,onReady){
 const shell=new T.Group();shell.name='fazendeira-meshy';shell.visible=false;group.add(shell);
 let bones,plant,bodyMesh,generation=0,profile;
 const palette=()=>{
  const d=bodyMesh.material.userData.dyes;
  for(const [i,k] of ['hair','cloth','shirt'].entries()){
   const key=({hair:'hairColor',cloth:'clothesColor',shirt:'shirtColor'})[k];
   const c=profile[key]||DEFAULT_PROFILE[key];d[k].set(c);
   d.on.setComponent(i,Number(Boolean(profile[key+'Custom']||c!==DEFAULT_PROFILE[key])));
  }
 };
 function set(look,enabled){
  profile=look;
  const next=++generation;
  const show=Boolean(enabled&&selected(look)&&typeof window!=='undefined');
  shell.visible=show&&Boolean(bodyMesh);
  if(shell.visible)palette();
  onReady(shell.visible);
  if(!show||bodyMesh)return;
  load().then(data=>{
   if(next!==generation)return;
   bones=kin.map((parent,i)=>{
    const b=new T.Bone(),anchor=parent<0?[0,0,0]:points[parent];
    b.name=skeleton.bones[i]?.name||'joint '+i;
    b.position.set(...points[i].map((v,k)=>v-anchor[k]));
    return b;
   });
   bones.forEach((b,i)=>(kin[i]<0?shell:bones[kin[i]]).add(b));
   bodyMesh=new T.SkinnedMesh(data.geo,material(data));
   bodyMesh.name='fox-meshy-selected';bodyMesh.castShadow=true;bodyMesh.frustumCulled=false;
   shell.add(bodyMesh);
   shell.updateWorldMatrix(true,true);bodyMesh.bind(new T.Skeleton(bones));
   // Both skinned avatars use the same motion, with ground fit solved at the
   // shorter imported legs and boot landmarks instead of native pivots.
   plant=makeFootPlacement(shell,[bones[4],bones[7]],[bones[5],bones[8]],[bones[12],bones[13]],[bones[6],bones[9]],group.parent?.parent);
   palette();shell.visible=true;onReady(true);
  }).catch(err=>console.warn('Fazendeira de referência não carregada:',err.message));
 }
 function sync(pose){
  if(!shell.visible||!bones)return false;
  for(let i=0;i<24;i++)bones[i].quaternion.copy(skeleton.bones[i].quaternion);
  for(const idx of [2,3,16,17]){
   const legacy=skeleton.bones[idx],s=idx===2||idx===16?-1:1;
   bones[idx].position.set(points[idx][0]+legacy.position.x-s*.225,points[idx][1]+legacy.position.y-.952,points[idx][2]+legacy.position.z-.035);
  }
  plant.update(pose);
  return true;
 }
 return {set,sync,get visible(){return shell.visible}};
}
