import * as T from '../three.module.js';
import {CONCEPT_OUTFITS,DEFAULT_PROFILE} from '../profile-rules.js?v=palette-1';

const ROLES=new Set(['fixed','cloth','shirt','hair','hat','hat-cloth','atlas-fixed','atlas-hair']);
const lim=(a)=>Number.isInteger(a)&&a>=0;
const validBounds=(a)=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);

export function parseHfxAvatar(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<16)throw Error('Modelo HFX1 incompleto.');
 const h=new DataView(buffer);
 if(h.getUint32(0,false)!==0x48465831)throw Error('Tipo de modelo HFX desconhecido.');
 const jsonLength=h.getUint32(4,true);
 if(!jsonLength||jsonLength>16_384||8+jsonLength>buffer.byteLength)throw Error('Cabeçalho HFX inválido.');
 const {vertexCount:n,indexCount:i,groups,bounds,uv:hasUv}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,jsonLength)));
 const pos=8+Math.ceil(jsonLength/4)*4;
 const bytesEnd=pos+28*n+2*i;
 const uvPos=Math.ceil(bytesEnd/4)*4;
 const size=hasUv?uvPos+8*n:bytesEnd;
 if(!lim(n)||n<3||n>65535||!lim(i)||i<3||i>600000||i%3||size>buffer.byteLength||buffer.byteLength-size>3)throw Error('Tamanho de modelo HFX inválido.');
 if(!Array.isArray(groups)||!groups.length||groups.length>8)throw Error('Grupos HFX inválidos.');
 let end=0;const seen=new Set();
 for(const part of groups){
  if(!part||!ROLES.has(part.role)||seen.has(part.role)||part.start!==end||!lim(part.count)||part.count===0||part.count%3)throw Error('Grupo HFX inválido.');
  seen.add(part.role);end+=part.count;
 }
 if(end!==i||!validBounds(bounds?.min)||!validBounds(bounds?.max)||bounds.min.some((value,k)=>value>bounds.max[k]))throw Error('Limites do modelo HFX inválidos.');
 const geometry=new T.BufferGeometry();
 const positions=new Float32Array(buffer,pos,3*n);
 const normals=new Int8Array(buffer,pos+12*n,4*n);
 const colors=new Uint8Array(buffer,pos+16*n,4*n);
 const joints=new Uint8Array(buffer,pos+20*n,4*n);
 const weights=new Uint8Array(buffer,pos+24*n,4*n);
 const index=new Uint16Array(buffer,pos+28*n,i);
 let maxJoint=0;
 for(let k=0;k<n*4;k+=4){
  if(!Number.isFinite(positions[k/4*3])||!Number.isFinite(positions[k/4*3+1])||!Number.isFinite(positions[k/4*3+2]))throw Error('Posição HFX inválida.');
  if(Math.abs(weights[k]+weights[k+1]+weights[k+2]+weights[k+3]-255)>2)throw Error('Peso HFX inválido.');
  maxJoint=Math.max(maxJoint,joints[k],joints[k+1],joints[k+2],joints[k+3]);
 }
 if(maxJoint>27||index.some(x=>x>=n))throw Error('Índice HFX inválido.');
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 geometry.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(normals,4),3,0,true));
 geometry.setAttribute('color',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(colors,4),3,0,true));
 geometry.setAttribute('skinIndex',new T.BufferAttribute(joints,4));
 geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true));
 geometry.setIndex(new T.BufferAttribute(index,1));
 if(hasUv)geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(buffer,uvPos,2*n),2));
 geometry.boundingBox=new T.Box3(new T.Vector3(...bounds.min),new T.Vector3(...bounds.max));
 geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere());
 geometry.userData={roles:groups.map(g=>({...g})),maxJoint};
 groups.forEach(({start,count},k)=>geometry.addGroup(start,count,k));
 return geometry;
}

export function selectConceptAssets(profile={}){
 const sex=profile.sex==='female'?'female':'male';
 const outfit=CONCEPT_OUTFITS.find(([id])=>id===profile.outfit)?.[2];
 const style=profile.hairstyle||'default',hat=profile.hat||'cap';
 const matchingHat=Boolean(outfit&&hat==='cap');
 const conceptHead=sex==='female'?(style==='braids'||style==='default'):(Boolean(outfit)&&(style==='short'||style==='default'));
 const head=conceptHead
  ? (sex==='female'?(hat==='none'?'head-female-bare':!outfit&&hat==='cap'?'head-female-cap':'head-female-hat'):'head-male-bare')
  : null;
 return {outfit:outfit?outfit+'-'+sex:null,head,matchingHat};
}

const paletteKeys={cloth:'clothesColor','hat-cloth':'clothesColor',shirt:'shirtColor',hair:'hairColor','atlas-hair':'hairColor'};
const tintable=(p,key)=>Boolean(p[key+'Custom']||(p[key]&&p[key]!==DEFAULT_PROFILE[key]));
export function createConceptMaterial(role,atlas){
 const isAtlas=role.startsWith('atlas-')&&atlas;
 const m=new T.MeshStandardMaterial({vertexColors:!isAtlas,map:isAtlas?atlas:null,roughness:role==='hat'?.87:.89,metalness:0});
 m.name='Fox Concept · '+role;
 if(paletteKeys[role]){
  const tint={value:new T.Color(1,1,1)},strength={value:0};
  m.userData.palette={key:paletteKeys[role],tint,strength};
  m.customProgramCacheKey=()=> 'fox-concept-palette-v1';
  m.onBeforeCompile=shader=>{
   shader.uniforms.foxConceptTint=tint;shader.uniforms.foxConceptStrength=strength;
   shader.fragmentShader='uniform vec3 foxConceptTint;\nuniform float foxConceptStrength;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float foxTone=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float foxShade=pow(clamp(foxTone/.31,.08,1.72),.69);
    vec3 foxDye=clamp(foxConceptTint*foxShade,0.0,1.0);
    diffuseColor.rgb=mix(diffuseColor.rgb,foxDye,foxConceptStrength);
   `);
  };
 }
 return m;
}
const fetched=new Map();
const MAX_BUFFERS=5;
async function requestConceptBuffer(name){
 const existing=fetched.get(name);
 if(existing){fetched.delete(name);fetched.set(name,existing);return existing;}
 const url=new URL('./wardrobe-assets/'+name+'.bin?v=0603',import.meta.url);
 const pending=fetch(url).then(r=>{if(!r.ok)throw Error('Modelo não encontrado.');return r.arrayBuffer();});
 fetched.set(name,pending);
 if(fetched.size>MAX_BUFFERS)fetched.delete(fetched.keys().next().value);
 pending.catch(()=>{if(fetched.get(name)===pending)fetched.delete(name);});
 return pending;
}

export function installConceptWardrobe(group,skeleton,bindMatrix,{onReady=()=>{},atlas=null,load=typeof window!=='undefined'?requestConceptBuffer:null}={}){
 const active=new Map();
 let revision=0,profile={},wanted={outfit:null,head:null,matchingHat:false};
 function dispose(entry){group.remove(entry.mesh);entry.mesh.geometry.dispose();entry.mesh.material.forEach(mat=>mat.dispose());}
 function visibility(){
  for(const [slot,entry] of active){
   const newMesh=entry.mesh;
   newMesh.visible=Boolean(wanted[slot]===entry.name);
   for(let k=0;k<newMesh.material.length;k++){
    const mat=newMesh.material[k],role=newMesh.geometry.userData.roles[k].role,t=mat.userData.palette;
    mat.visible=slot!=='outfit'||role!=='hat'&&role!=='hat-cloth'||wanted.matchingHat;
    if(t){t.tint.value.set(profile[t.key]||DEFAULT_PROFILE[t.key]);t.strength.value=tintable(profile,t.key)?1:0;}
   }
  }
  const outfit=active.get('outfit')?.mesh.visible||false,head=active.get('head')?.mesh.visible||false;
  onReady({outfit,head,headCap:head&&active.get('head').name==='head-female-cap',matchingHat:outfit&&wanted.matchingHat&&active.get('outfit').mesh.geometry.userData.roles.some(g=>g.role==='hat'||g.role==='hat-cloth')});
 }
 function makeEntry(slot,name,buffer){
  const geo=parseHfxAvatar(buffer);
  if(geo.userData.maxJoint>=skeleton.bones.length)throw Error('Rig incompatível com modelo HFX.');
  const m=geo.userData.roles.map(({role})=>createConceptMaterial(role,atlas));
  const mesh=new T.SkinnedMesh(geo,m);
  mesh.name='fox-concept-'+slot+'-'+name;
  mesh.castShadow=true;mesh.receiveShadow=false;mesh.frustumCulled=false;
  group.add(mesh);
  mesh.bind(skeleton,bindMatrix);
  return {mesh,name};
 }
 function apply(next={},enabled=true){
  profile=next;
  wanted=enabled&&load?selectConceptAssets(profile):{outfit:null,head:null,matchingHat:false};
  const generation=++revision;
  for(const [slot,entry] of active)if(wanted[slot]!==entry.name){dispose(entry);active.delete(slot);}
  visibility();
  const selection={...wanted};
  const missing=Object.entries(selection).filter(([slot,name])=>slot!=='matchingHat'&&name&&!active.has(slot));
  if(!missing.length)return Promise.resolve();
  return Promise.all(missing.map(([slot,name])=>load(name).then(data=>[slot,name,data],()=>[slot,name,null]))).then(results=>{
   if(generation!==revision)return;
   // Outfit and head are made visible in the same frame, avoiding missing head / stacked hats.
   for(const [slot,name,buffer] of results){
    if(!buffer)continue;
    try{active.set(slot,makeEntry(slot,name,buffer));}
    catch(e){console.warn('Mantive a aparência anterior: '+e.message);}
   }
   // Do not activate a new outfit whose required matching head did not load.
   if(selection.outfit&&selection.head&&(!active.has('outfit')||!active.has('head'))){
    for(const entry of active.values())dispose(entry);
    active.clear();
   }
   visibility();
  });
 }
 return {apply};
}
