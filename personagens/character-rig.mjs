import humano from '../humano.js';
import {legs as stridePose} from '../ciclos626.js';
import {costura} from './costura.mjs';
import {stitch,underCap} from './estacoes.mjs';
import {collection} from './original.mjs';
import {bibPattern} from './jardineira.mjs';
import {fieldFabric,FABRIC_IDS} from './field-fabric.mjs';
import {residentParts} from './resident-parts.mjs';
// Shared visual rig. No DOM, scene, storage or game state dependencies.
// Inject the exact Three module in use by your renderer. The caller owns animation and world position.
export function createCharacterRig(T,Loader){
const norm=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]/g,'').toLowerCase();
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const modularParts=residentParts(T);
const neutralSkin=new T.Color('#e1a584');
const skinFactor=new T.Color();
function garmentShader(m,kind){
 const dye={tone:{value:new T.Color()},clip:{value:2},skin:{value:new T.Color(1,1,1)}};
 m.userData.shade=dye;m.userData.shaderKind=kind;
 m.customProgramCacheKey=()=>kind;
 m.onBeforeCompile=shader=>{
  shader.uniforms.foxTint=dye.tone;shader.uniforms.foxClip=dye.clip;shader.uniforms.foxSkin=dye.skin;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 avatarBind;').replace('#include <begin_vertex>','#include <begin_vertex>\navatarBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 foxTint;uniform float foxClip;uniform vec3 foxSkin;varying vec3 avatarBind;');
  if(kind==='skinClip')shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(avatarBind.y>foxClip)discard;');
  else if(kind==='armClip')shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(foxClip>-1.0 && (abs(avatarBind.x)-.225)*.667+(.952-avatarBind.y)*.745<foxClip)discard;');
  else shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>' ,`#include <map_fragment>
   vec3 rgb=diffuseColor.rgb;
   float hue=smoothstep(.49,.65,(rgb.g-rgb.b)/max(.001,rgb.r-rgb.b))*smoothstep(.035,.105,rgb.r-rgb.b);
   float faceMask=smoothstep(.035,.115,rgb.r-rgb.b)*smoothstep(.018,.19,rgb.r)*smoothstep(.56,.82,1.-(rgb.g-rgb.b)/max(.001,rgb.r-rgb.b)*.40);
   float hairMask=max(smoothstep(1.357,1.406,avatarBind.y),
    smoothstep(.143,.222,abs(avatarBind.x))*smoothstep(1.124,1.183,avatarBind.y));
   // A nuca e parte do bob estão pintadas no próprio atlas do rosto.
   vec3 pigment=sqrt(max(rgb,vec3(0.)));
   float straw=smoothstep(.33,.49,(pigment.g-pigment.b)/max(.002,pigment.r-pigment.b));
   float nape=1.-smoothstep(.006,.041,avatarBind.z);
   float outer=max(smoothstep(.175,.218,abs(avatarBind.x)),smoothstep(1.348,1.385,avatarBind.y));
   hairMask=max(nape,outer);
   hue=max(nape,straw);
   float value=dot(rgb,vec3(.213,.715,.072));
   if(foxTint.r>=0.)diffuseColor.rgb=mix(rgb,foxTint*clamp(pow(max(value,.01)/.38,.61),.22,1.55),hue*hairMask);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*foxSkin,faceMask*(1.-hue*hairMask));
  `);
 };
}
const bodyKeys=['Esbelto','Robusto','Forte'];
const partIds=['RoupaSafari','AcessorioMochila','AcessorioBinoculo','AcessorioCantil','ChapeuUshanka','ChapeuInvertido','Mangas','RoupaExplorador','RoupaChuva','ChapeuBone','ChapeuSafari','ChapeuBucket','ChapeuGorro','Blusa','Calca','Bracos','Maos','Canelas','Cinto','Botas','Cabelo_F','Cabelo_M','Face_F','Face_M','Crânio_F','Crânio_M','Trancas'];
function partId(o){for(let n=o;n;n=n.parent){const name=norm(n.name);const id=partIds.find(id=>name===norm(id)||name.startsWith(norm(id)+'_'));if(id)return id}return ''}
function skinCopy(root){
 const live=root.clone(true),map=new Map();
 const collect=(a,b)=>{map.set(a,b);for(let i=0;i<a.children.length;i++)collect(a.children[i],b.children[i]);};collect(root,live);
 const skels=new Map();
 for(const [a,b] of map)if(a.isSkinnedMesh){
  let skel=skels.get(a.skeleton);if(!skel){skel=new T.Skeleton(a.skeleton.bones.map(k=>map.get(k)),a.skeleton.boneInverses.map(k=>k.clone()));skels.set(a.skeleton,skel)}
  b.bind(skel,a.bindMatrix.clone());b.material=a.material.clone();
  b.castShadow=true;b.receiveShadow=true;b.frustumCulled=false;
 }
 return live;
}
function sleeveWeights(mesh){
 const g=mesh.geometry.clone(),idx=g.attributes.skinIndex,w=g.attributes.skinWeight,p=g.attributes.position;
 const target=g.morphAttributes.position[mesh.morphTargetDictionary.MangaCurta];
 const bones=mesh.skeleton.bones.map(b=>norm(b.name).replaceAll('_',''));
 const namesFor=sign=>['pelveetronco','braco'+sign,'antebraco'+sign].map(n=>bones.indexOf(n));
 const right=namesFor(1),left=namesFor(-1);
 if([...left,...right].some(i=>i<0))throw new Error('Bones not found for field sleeve');
 const rings=[];
 for(let i=0;i<p.count;i++){
  const sign=p.getX(i)<0?-1:1,d0=(Math.abs(p.getX(i))-.225)*.667+(.952-p.getY(i))*.745;
  const d1=d0+sign*target.getX(i)*.667-target.getY(i)*.745;
  rings.push([d0,d1]);
  idx.setXYZW(i,...(sign===1?right:left),0);
 }
 idx.needsUpdate=true;mesh.geometry=g;
 mesh.userData.applyShortWeights=value=>{
  if(mesh.userData.prevLength===value)return;
  mesh.userData.prevLength=value;
  rings.forEach(([a,b],i)=>{
   const d=T.MathUtils.lerp(a,b,value),upper=smooth(d,-.049,.051),lower=smooth(d,.169,.314);
   w.setXYZW(i,1-upper,upper*(1-lower),upper*lower,0);
  });
  w.needsUpdate=true;
 };
}
function garmentWeights(mesh,part){
 const g=mesh.geometry.clone(),i=g.attributes.skinIndex,w=g.attributes.skinWeight;
 const baseI=i.array.slice(),baseW=w.array.slice(),p=g.attributes.position, morphIndex=mesh.morphTargetDictionary?.[part==='Blusa'?'MangaCurta':'Bermuda'];
 const morph=g.morphAttributes.position?.[morphIndex]; if(!morph)return;
 const bones=mesh.skeleton.bones.map(b=>norm(b.name).replaceAll('_',''));mesh.geometry=g;
 const transformed=[];
 for(let at=0;at<p.count;at++){
  const [x,y,z]=[p.getX(at),p.getY(at),p.getZ(at)],sign=x<0?'-1':'1';
  const y1=g.morphTargetsRelative?y+morph.getY(at):morph.getY(at);
  const x1=g.morphTargetsRelative?x+morph.getX(at):morph.getX(at);
  const z1=g.morphTargetsRelative?z+morph.getZ(at):morph.getZ(at);
  if(Math.hypot(x-x1,y-y1,z-z1)<.006||!Number.isFinite(x1))continue;
  const long=part==='Blusa';
  const wanted=[(long?'braco':'quadril')+sign,(long?'antebraco':'joelho')+sign].map(b=>bones.indexOf(b));if(wanted.some(i=>i<0))continue;
  const lower=long?Math.max(smooth(Math.abs(x1),.37,.45),1-smooth(y1,.685,.792)):1-smooth(y1,.29,.43);
  const base=[];
  for(let k=0;k<4;k++)if(baseW[at*4+k]>.0001)base.push([baseI[at*4+k],baseW[at*4+k]]);
  transformed.push({at,wanted,lower,base});
 }
 mesh.userData.applyShortWeights=value=>{
  if(value===mesh.userData.prevLength)return;mesh.userData.prevLength=value;
  for(const {at,wanted,lower,base} of transformed){
   const weights=new Map(base.map(([i,w])=>[i,w*(1-value)]));
   for(let k=0;k<2;k++)weights.set(wanted[k],(weights.get(wanted[k])||0)+value*(k?lower:1-lower));
   const best=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=best.reduce((n,e)=>n+e[1],0);
   for(let k=0;k<4;k++){i.array[at*4+k]=best[k]?.[0]||0;w.array[at*4+k]=(best[k]?.[1]||0)/sum;}
  }
  i.needsUpdate=w.needsUpdate=true;
 };
}
function makeAvatar(source,opts,phase=0){
 const root=skinCopy(source);
 root.updateMatrixWorld(true);
 const bones=new Map(),parts=[];
 root.traverse(o=>{
  if(o.isBone){
   const inv=o.getWorldQuaternion(new T.Quaternion()).invert();
   bones.set(norm(o.name).replaceAll('_',''),{o,inv,basis:inv.clone().invert(),base:o.quaternion.clone(),ax:new T.Vector3(1,0,0).applyQuaternion(inv),ay:new T.Vector3(0,1,0).applyQuaternion(inv),az:new T.Vector3(0,0,1).applyQuaternion(inv)});
  }
  if(!o.isSkinnedMesh)return;
  const id=partId(o);parts.push({o,id,color:o.material.color.clone()});
  if(id==='Mangas')sleeveWeights(o);
  if(id.startsWith('Cabelo')){
   const fit={value:0};
   o.material.userData.capFit=fit;
   o.material.customProgramCacheKey=()=> 'cabelo-bone-original';
   o.material.onBeforeCompile=s=>{
    s.uniforms.fitOriginal=fit;
    s.vertexShader='uniform float fitOriginal;\n'+s.vertexShader.replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
      float opening=(1.-smoothstep(.062,.12,abs(transformed.x)))*smoothstep(.13,.21,transformed.z);
      float tucked=fitOriginal*smoothstep(1.315,1.465,transformed.y)*(1.-opening);
      transformed.xz*=1.-.16*tucked;
      transformed.y-=.025*tucked;
      transformed.y+=.026*fitOriginal*opening*smoothstep(1.43,1.5,transformed.y);`);
   };
  }
  if(id==='RoupaSafari'&&o.material.name.includes('lona'))bibPattern(o.material);
  if((id==='Mangas'||id==='Blusa')&&!/couro/i.test(o.material.name))fieldFabric(o.material);
  if(id==='Calca')garmentWeights(o,id);
  if(id==='Face_F'||id==='Face_M')garmentShader(o.material,'faceHair');
  if(id==='Bracos')garmentShader(o.material,'armClip');
  if(id==='Canelas'&&o.material.name.toLowerCase().includes('pele'))garmentShader(o.material,'skinClip');
 });

 const tailor=costura(T,Loader,root,bones,norm,parts);
 const originals=collection(T,root,bones,norm,Loader);
 const extra=modularParts.prepare(root,parts,bones);
 let stature=1;
 const apply=o=>{
  const original=originals.ready(o,apply);
  if(o.season)for(const part of parts)if(!('seams' in part)){
    part.seams=stitch(T,part.o.material,part.id);
    if(part.seams){part.rough=part.o.material.roughness;part.o.material.needsUpdate=true;}
  }
  if(o.outfit==='original'&&!original)o={...o,outfit:'overalls'};
  stature=o.scale??1;
  skinFactor.set(o.colors.skin??'#e1a584');skinFactor.r/=neutralSkin.r;skinFactor.g/=neutralSkin.g;skinFactor.b/=neutralSkin.b;
  for(const {o:m,id,color,seams,rough} of parts){
   if(seams)m.material.roughness=rough;
   seams?.(o);
   if(id.startsWith('resident:'))continue;
   const bib=o.outfit==='overalls';
   const natural=original&&o.colors.hair===(o.face==='F'?'#b07d41':'#633824');
   const isHat=id.startsWith('Chapeu'),alt=id.startsWith('Roupa'),acc=id.startsWith('Acessorio'),shortTop=bib||o.outfit==='explorer'||o.outfit==='safari';
   const hair=id.startsWith('Cabelo'),scalp=id.startsWith('Crânio'),face=id.startsWith('Face');
   m.visible=(hair||scalp||face)?id.endsWith('_'+o.face)&&(!hair||['short','braids'].includes(o.hair)):id==='Trancas'?o.hair==='braids':
   isHat?id==='Chapeu'+o.hat:acc?id==='Acessorio'+o.accessory:alt?id===({explorer:'RoupaExplorador',rain:'RoupaChuva',safari:'RoupaSafari'}[o.outfit]):
   (id==='Blusa'||id==='Mangas'||id==='Cinto')?o.outfit==='field':id==='Bracos'?o.outfit!=='rain':true;
   if(m.material.userData.capFit)m.material.userData.capFit.value=Number(original&&o.hat==='Invertido');
   if(hair){m.userData.fullHair??=m.geometry;m.geometry=o.season&&['Safari','Bucket','Gorro','Ushanka','Bone'].includes(o.hat)?underCap(T,m.userData.fullHair,m.morphTargetDictionary?.SobChapeu):m.userData.fullHair;}
   if(original&&!(hair||scalp||face||id==='Trancas'||(isHat&&o.hat!=='Invertido')||acc&&id!=='AcessorioMochila'))m.visible=false;
   if(m.material.userData.bib)m.material.userData.bib.value=bib;
   if(bib&&alt)m.visible=Boolean(m.material.userData.bib);
   if(bib&&id==='Cinto')m.visible=true;
   const sub=m.material.name.toLowerCase(),shader=m.material.userData.shade;
   if(shader){shader.skin.value.copy(skinFactor);shader.tone.value.set(o.colors.hair);if(natural)shader.tone.value.setRGB(-1,-1,-1);shader.clip.value=id==='Bracos'?(shortTop?.116:.025):.218+.152*o.pants;}
   const role=isHat?'hat':acc?(/metal|vidro|lente|fivela|rebite/.test(sub)?null:'accessory'):alt?(/metal|vidro|lente|fivela|rebite/i.test(sub)?null:'top'):hair||id==='Trancas'&&!sub.includes('couro')||scalp&&!sub.includes('pele')?'hair':
    (id==='Blusa'||id==='Mangas')?sub.includes('couro')?'detail':'top':id==='Calca'?sub.includes('ocre')?'detail':'pants':
    id==='Botas'?sub.includes('linha')?'detail':'boot':id==='Cinto'?'detail':null;
   if(role==='hair'&&natural){m.material.color.copy(color);if(m.userData.nativeMap&&!m.material.map){m.material.map=m.userData.nativeMap;m.material.needsUpdate=true;}}
   else if(role){m.material.color.set(o.colors[role]);
    if(m.material.map){m.userData.nativeMap=m.material.map;m.material.map=null;m.material.needsUpdate=true;}
    if(role==='hair'){if(/trigo|canela|mel/.test(sub))m.material.color.multiplyScalar(1.25);if(/cafe|café/.test(sub))m.material.color.multiplyScalar(.78);}
    if(isHat||alt||acc){
     const luminance=.213*color.r+.715*color.g+.072*color.b;
     const strength=T.MathUtils.clamp(Math.pow(Math.max(.02,luminance)/.26,.4),.40,1.32);
     m.material.color.multiplyScalar(strength);
    }
    if(id==='Blusa'&&sub.includes('canesu'))m.material.color.multiplyScalar(.84);
    if(role==='boot'&&sub.includes('sola'))m.material.color.multiplyScalar(.50);
   }else{m.material.color.copy(color);if(!face&&sub.includes('pele'))m.material.color.multiply(skinFactor);}
   if(bib&&o.colors.pants==='#9b7754'&&id==='Calca')m.material.color.set(sub.includes('ocre')?'#938b9c':'#777181');
   if(bib&&o.colors.detail==='#caac72'&&id==='Cinto')m.material.color.set(sub.includes('caqui')?'#777181':sub.includes('fivela')?'#cb9851':'#79533a');
   if(m.material.userData.fabric)m.material.userData.fabric.value=Math.max(0,FABRIC_IDS.indexOf(o.fabric));
   if(o.season){
    if(o.season===3&&id==='Botas'&&sub.includes('linha'))m.visible=false;
    if(o.season===4&&id==='AcessorioMochila'&&o.accessory==='Binoculo'){m.visible=true;m.material.color.set('#905a39');}
    if(o.season===4&&id==='AcessorioBinoculo')m.material.color.set('#3d3832');
    if(id==='Maos'&&o.season!==1)m.material.color.set(o.colors.detail);
    if(id==='RoupaExplorador'&&sub.includes('linho'))m.material.color.set('#ebd9b9');
    if(id==='RoupaChuva'&&sub.includes('linho'))m.material.color.set('#ecdab8');
    if(id==='RoupaChuva'&&sub.includes('pinho'))m.material.color.set(o.colors.top).multiplyScalar(.69);
    if(id==='RoupaChuva'&&sub.includes('grafite'))m.material.color.set('#544338');
    if(id==='RoupaExplorador'&&sub.includes('couro'))m.material.color.set(o.colors.detail);
    if(id.startsWith('Chapeu')&&sub.includes('couro'))m.material.color.set(o.colors.detail);
    if(id==='RoupaSafari'&&sub.includes('linha'))m.material.color.set(o.colors.top).multiplyScalar(.52);
    if(id==='Calca'&&!sub.includes('ocre'))m.material.color.set(o.colors.pants);
    if(id==='RoupaChuva'||id==='ChapeuBucket')m.material.roughness=.63;
   }
   const dict=m.morphTargetDictionary;
   if(dict){
    for(const b of bodyKeys)if(dict[b]!==undefined)m.morphTargetInfluences[dict[b]]=o.shape===b?o.silhouette:0;
    for(const b of bodyKeys)if(dict[b+'Manga']!==undefined)m.morphTargetInfluences[dict[b+'Manga']]=o.shape===b?o.silhouette*o.sleeve:0;
    if(dict.SobreCapa!==undefined)m.morphTargetInfluences[dict.SobreCapa]=o.outfit==='rain'?1:0;
    if(dict.SobChapeu!==undefined)m.morphTargetInfluences[dict.SobChapeu]=o.hat==='none'?0:original&&hair&&o.hat==='Invertido'?1.28:1;
    if(dict.GolaAberta!==undefined){const c=o.collar??.5;m.morphTargetInfluences[dict.GolaAberta]=Math.max(0,1-2*c);m.morphTargetInfluences[dict.GolaFechada]=Math.max(0,2*c-1);}
    if(dict.MangaCurta!==undefined)m.morphTargetInfluences[dict.MangaCurta]=o.sleeve;
    if(dict.Bermuda!==undefined)m.morphTargetInfluences[dict.Bermuda]=o.pants;
   }
   m.userData.applyShortWeights?.(id==='Mangas'?o.sleeve:o.pants);
  }
  extra.apply(o);tailor.apply(o);
 };
 const dispose=()=>{root.removeFromParent();originals.dispose();tailor.dispose();extra.dispose();for(const {o} of parts){o.material.dispose();if(o.userData.applyShortWeights)o.geometry.dispose();}};
 const ret={root,bones,parts,apply,phase,dispose,get stature(){return stature}};apply(opts);return ret;
}
const Q=new T.Quaternion(),tmp1=Q.clone(),tmp2=Q.clone();
const curves=Object.entries(humano).map(([name,keys])=>[norm(name),keys]);
function bend(b,key,x=0,y=0,z=0){const v=b.get(key);if(!v)return;v.o.quaternion.copy(v.base);if(x)v.o.quaternion.multiply(Q.setFromAxisAngle(v.ax,x));if(y)v.o.quaternion.multiply(Q.setFromAxisAngle(v.ay,y));if(z)v.o.quaternion.multiply(Q.setFromAxisAngle(v.az,z));}
function animateAvatar(a,time,kind,elapsed){
 const t=time+a.phase,run=kind==='run',walking=kind==='walk',moving=run||walking,ride=kind==='ride';
 const k=((elapsed+a.phase*.28)%1.53)/1.53,fold=kind==='collect'?smooth(k,0,.37)*(1-smooth(k,.51,.89)):0;
 const stretch=kind==='collect'?smooth(k,.56,.75)*(1-smooth(k,.77,.99)):0;
 const rate=run?10.1:6.8,amp=run?1:.60,walk=Math.sin(t*rate);
 const back=a.root.userData.npc;
 if(back){const phase=t*.43;a.root.rotation.y=a.root.userData.baseYaw+.22*Math.sin(phase);}
 a.root.scale.set(1+.021*fold,1-.065*fold+.028*stretch,1+.021*fold);
 a.root.scale.multiplyScalar(a.stature);
 a.root.position.y=(moving?(run?.060:.029)*Math.abs(walk) : ride?.39+.022*Math.sin(t*7) : -.115*fold+.018*stretch);
 for(const {o:m,id} of a.parts)if(m.morphTargetDictionary?.AjusteMontaria!==undefined)m.morphTargetInfluences[m.morphTargetDictionary.AjusteMontaria]=ride?1:id==='RoupaChuva'?run?.69:fold*.71:0;
 const b=a.bones;
 if(!moving)for(const [key] of curves){const j=b.get(key);if(j)j.o.quaternion.copy(j.base)}
 bend(b,'pelveetronco',moving?(run?.13:.039):ride?.11:fold*.44,moving?.034*amp*Math.cos(t*rate):0,moving?.042*amp*walk:0);
 bend(b,'cabeca',moving?-.09*amp:ride?-.08:-fold*.16,.03*Math.sin(t*1.8),-.028*Math.sin(t*2.1));
 for(const s of [-1,1]){
  const p=s*walk,tr=moving?p*amp:0;
  bend(b,'braco'+s,moving?-.05+.65*tr:ride?-.79:-.16-(s===1?.70:.35)*fold,0,-s*(ride?.16:moving?.20:.34));
  bend(b,'antebraco'+s,moving?-(run?.56:.28)-.24*Math.max(0,-tr):ride?-.35:-.24+.19*fold);
  bend(b,'quadril'+s,moving?-.72*tr:ride?-1.18:-.22*fold,ride?s*.10:0,ride?s*.29:0);
  bend(b,'joelho'+s,moving?.20*amp+.65*Math.max(0,tr):ride?1.15:.31*fold);
  bend(b,'pe'+s,moving?-.22*Math.max(0,tr):ride?-.22:-.17*fold);
  for(let j=0;j<3;j++)bend(b,'tranca'+j+s,moving?amp*(.16+.16*Math.sin(t*rate*.89-j*.52)):ride?.15:-.16*fold,s*.07*Math.sin(t*4-j*.62),s*.06*Math.cos(t*5-j*.55));
 }
 if(moving){
  const phase=(t*rate/(2*Math.PI)+.5)%1;
  for(const [name,keys] of curves){
   const joint=b.get(name);
   if(!joint)continue;
   stridePose(Q,tmp1,tmp2,keys,phase,run?1:0);
   joint.o.quaternion.copy(joint.base).multiply(joint.inv).multiply(Q).multiply(joint.basis);
  }
 }
}
return {makeAvatar, animatePreview:animateAvatar};
}
