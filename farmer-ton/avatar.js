import * as T from '../three.module.js';
import source from './mesh.js?v=ton-fbx-1';
import {farmerAvatarModel} from '../profile-rules.js?v=0.59.0';
import {installTonWardrobe} from './wardrobe.js?v=7';
import {installOriginalFemale} from './female-sculpt.js?v=1';

const read=(x,t)=>new t(Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer);
export {makeTonWeights,REST} from './weights.js?v=3';
import {REST,surfaceTonWeights} from './weights.js?v=3';

export function isOriginalFarmerProfile(profile={}){
 return farmerAvatarModel(profile)==='approved';
}
export function makeTonGeometry(){
 const g=new T.BufferGeometry(),arr=read(source.xyz,Float32Array),triangles=read(source.idx,Uint16Array),{indices,weights}=surfaceTonWeights(arr,triangles);
 g.setAttribute('position',new T.BufferAttribute(arr,3));g.setAttribute('normal',new T.BufferAttribute(read(source.norm,Float32Array),3));g.setAttribute('uv',new T.BufferAttribute(read(source.uv,Float32Array),2));
 g.setIndex(new T.BufferAttribute(triangles,1));
 g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
let assets;
export function loadTonFarmer(){
 if(!assets)assets=(async()=>{
  const loader=new T.TextureLoader();
  const [map,normalMap]=await Promise.all(['albedo.webp','normal.webp'].map(i=>loader.loadAsync(new URL(i+'?v=ton-opt-2',import.meta.url).href)));
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;normalMap.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.35,.35),roughness:.88,metalness:0});
  // The supplied atlas already includes soft shadow detail. Let the material
  // keep its texture contrast without multiplying that occlusion at farm scale.
  material.customProgramCacheKey=()=> 'ton-texture-soft-light-2';
  material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float tonSourceLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    diffuseColor.rgb*=mix(1.27,1.03,smoothstep(.028,.46,tonSourceLuma));
   `).replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.46,.37);
    #include <opaque_fragment>`);
  };
  material.name='Ton FBX · material original com normal map';
  return {geometry:makeTonGeometry(),material};
 })().catch(e=>{console.warn('Modelo alternativo usado: o modelo original não pôde ser carregado.',e.message);return null;});
 return assets;
}
export function installTonFarmer(legacy,data,initialProfile=legacy.appearance){
 if(!data)return legacy;
 const old=legacy.setAppearance,group=new T.Group();group.name='fazendeiro-modelo-fbx-do-ton';
 const originalArt=[];
 legacy.farmer.traverse(o=>{if(o.isMesh)originalArt.push(o)});
 legacy.body.add(group);
 const make=(name,parent,x=0,y=0,z=0)=>{const o=new T.Bone();o.name=name;o.position.set(x,y,z);parent.add(o);return o};
 const root=make('Pelve e tronco',group),h=make('Cabeça',root,...REST.head),arms=[],shoulderSupports=[],elbows=[],elbowSupports=[],hands=[],fingers=[],thumbs=[],legs=[],knees=[],kneeSupports=[],feet=[];
 for(const dir of [-1,1]){
  const a=make('Braço '+dir,root,REST.shoulder[0]*dir,REST.shoulder[1],REST.shoulder[2]);
  const local=[(REST.elbow[0]-REST.shoulder[0])*dir,REST.elbow[1]-REST.shoulder[1],REST.elbow[2]-REST.shoulder[2]];
  arms.push(a);shoulderSupports.push(make('Apoio do ombro '+dir,root,REST.shoulder[0]*dir,REST.shoulder[1],REST.shoulder[2]));elbows.push(make('Antebraço '+dir,a,...local));elbowSupports.push(make('Apoio do cotovelo '+dir,a,...local));
  hands.push(make('Mão '+dir,elbows.at(-1),(REST.grip[0]-REST.elbow[0])*dir,REST.grip[1]-REST.elbow[1],REST.grip[2]-REST.elbow[2]));
  const attachDigit=(name,pivot)=>make(name+' '+dir,hands.at(-1),(pivot[0]-REST.grip[0])*dir,pivot[1]-REST.grip[1],pivot[2]-REST.grip[2]);
  fingers.push(attachDigit('Quatro dedos',REST.fingerPivot));thumbs.push(attachDigit('Polegar',REST.thumbPivot));
 }
 for(const dir of [-1,1]){
  const hip=make('Quadril '+dir,root,REST.hip[0]*dir,REST.hip[1],REST.hip[2]);
  const knee=make('Joelho '+dir,hip,dir*.001,-REST.thigh,REST.kneeShift),foot=make('Pé '+dir,knee,dir*.003,-REST.shin,REST.ankleShift);legs.push(hip);knees.push(knee);feet.push(foot);kneeSupports.push(make('Apoio do joelho '+dir,hip,dir*.001,-REST.thigh,REST.kneeShift));
 }
 const skinned=new T.SkinnedMesh(data.geometry,data.material);skinned.name='Malha enviada pelo Ton';skinned.castShadow=true;skinned.receiveShadow=false;skinned.frustumCulled=false;group.add(skinned);
 const skeleton=new T.Skeleton([root,h,...arms,legs[0],knees[0],feet[0],legs[1],knees[1],feet[1],...elbows,...kneeSupports,...elbowSupports,...shoulderSupports,...hands,...fingers,...thumbs]);
 group.updateWorldMatrix(true,true);skinned.bind(skeleton);
 const sculpt=installOriginalFemale(group,h,skeleton,skinned.bindMatrix);
 const updateWardrobe=installTonWardrobe(group,skinned,h);
 let enabled=false;
 const visibility=new Map(originalArt.map(x=>[x,x.visible]));
 function setAppearance(profile={}){
  enabled=isOriginalFarmerProfile(profile);group.visible=enabled;
  legacy.farmer.userData.tonModelActive=enabled;
  for(const mesh of originalArt)mesh.visible=visibility.get(mesh);
  const result=old(profile);
  const female=enabled&&profile.sex==='female';
  skinned.visible=!female;sculpt.apply(profile,female);
  if(enabled){for(const mesh of originalArt)mesh.visible=false;updateWardrobe(profile,female);}
  return result;
 }
 const grip=new T.Vector3();
 function syncTonPose(holding=false,tool=null,{time=0,motion=0,gait=0,seated=false,carrying=false,action=0}={}){
  sculpt.pose({time,motion,gait});
  if(tool)tool.position.set(0,0,0);
  if(!enabled)return;
  updateWardrobe.pose({time,motion,gait,seated});
  h.rotation.copy(legacy.head.rotation);
  for(let i=0;i<2;i++){
   const src=legacy.arms[i].rotation,dir=i===0?-1:1;
   const flex=.11+Math.max(0,-src.x)*.20+Math.max(0,src.x)*.10;
   arms[i].rotation.copy(src);
   arms[i].rotation.x+=flex*.27; // distribute the swing over shoulder and elbow
   arms[i].rotation.z-=dir*(holding?.50:.47);
   shoulderSupports[i].rotation.set(arms[i].rotation.x*.51,arms[i].rotation.y*.51,arms[i].rotation.z*.51);
   elbows[i].rotation.set(-flex,0,-dir*(holding?.085:.046));elbowSupports[i].rotation.copy(elbows[i].rotation);elbowSupports[i].rotation.x*=.5;elbowSupports[i].rotation.z*=.5;
   const wristSwing=Math.sin(gait+i*Math.PI-.56),rest=Math.sin(time*1.9+i*1.8)*(1-motion);
   hands[i].rotation.set(seated?-.14+rest*.045:holding?-.07-action*.12+wristSwing*.07*motion:rest*.07+wristSwing*.23*motion,dir*(holding?.035:rest*.036+wristSwing*.092*motion),dir*(holding?.065:.07+wristSwing*.08*motion));
   // Curl inside the palm when gripping, and keep a slower independent,
   // offset finger cadence when resting or walking instead of just swinging the wrist.
   const fingerWave=Math.sin(gait+i*Math.PI-.92),breath=Math.sin(time*1.62+i*1.20);
   const toolGrip=holding&&tool?.visible!==false;
   const curl=seated?.46+breath*.09:carrying?.52+breath*.055:toolGrip?(i===1?.70:.19)+action*(i===1?.09:.12)+breath*.045:.11+fingerWave*.25*motion+breath*.145*(1-motion);
   const oppose=seated?.24+breath*.055:carrying?.31+breath*.043:toolGrip?(i===1?.42:.14)+action*.075:curl*.46+breath*.075;
   fingers[i].rotation.set((holding?.040:.022)*curl,dir*curl*.065,-dir*curl);
   thumbs[i].rotation.set(-oppose*.25,-dir*oppose,dir*oppose*.80);
   legs[i].rotation.copy(legacy.legs[i].rotation);
   if(seated)legs[i].rotation.z=dir*.36;
   knees[i].rotation.copy(legacy.knees[i].rotation);
   kneeSupports[i].rotation.copy(knees[i].rotation);kneeSupports[i].rotation.x*=.5;
   feet[i].rotation.copy(legacy.feet[i].rotation);
  }
  if(tool?.visible&&tool.parent){
   hands[1].updateWorldMatrix(true,false);
   grip.setFromMatrixPosition(hands[1].matrixWorld);
   tool.parent.worldToLocal(grip);
   // Keep existing tool meshes and logic; align the legacy grip pivot to the
   // weighted wrist. Bound corrections so accessory bounds remain stable.
   tool.position.set(T.MathUtils.clamp(grip.x,-.11,.11),T.MathUtils.clamp(grip.y+.35,-.12,.12),T.MathUtils.clamp(grip.z-.075,-.12,.12));
  }
 }
 setAppearance(initialProfile);
 syncTonPose();
 return {...legacy,setAppearance,syncTonPose};
}
