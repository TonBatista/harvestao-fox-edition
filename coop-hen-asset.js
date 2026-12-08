import * as T from './three.module.js';

// Reads this project's packaged GLB (plain triangle meshes, one PNG and TRS animation).
const comps={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const arrays={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const keys={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color',TANGENT:'tangent'};
const props={translation:'position',rotation:'quaternion',scale:'scale'};
let asset=null,pending=null;
async function browserImage(bytes,mimeType){
 const blob=new Blob([bytes],{type:mimeType});
 if(typeof createImageBitmap==='function')return createImageBitmap(blob,{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});
 const url=URL.createObjectURL(blob);
 try{return await new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=url})}
 finally{URL.revokeObjectURL(url)}
}
export async function readCoopHen(bytes,loadImage=browserImage){
 const h=new DataView(bytes);
 if(h.getUint32(0,true)!==0x46546c67||h.getUint32(4,true)!==2||h.getUint32(8,true)!==bytes.byteLength)throw new Error('GLB inválido');
 const size=h.getUint32(12,true),binary=28+size;
 if(h.getUint32(16,true)!==0x4e4f534a||h.getUint32(24+size,true)!==0x004e4942)throw new Error('GLB sem dados de malha');
 const j=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
 const view=i=>{const b=j.bufferViews[i];if(b.buffer!==0)throw new Error('Buffer inesperado');return {b,offset:binary+(b.byteOffset||0)}};
 const attr=i=>{const a=j.accessors[i],{b,offset}=view(a.bufferView),C=arrays[a.componentType],w=comps[a.type];
  if(!C||!w||b.byteStride||a.sparse)throw new Error('Atributo incompatível');
  return new T.BufferAttribute(new C(bytes,offset+(a.byteOffset||0),a.count*w),w,!!a.normalized);
 };
 const textures=await Promise.all((j.textures||[]).map(async t=>{
  const d=j.images[t.source],{b,offset}=view(d.bufferView),im=await loadImage(new Uint8Array(bytes,offset,b.byteLength),d.mimeType);
  const map=new T.Texture(im);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;return map;
 }));
 const mats=j.materials.map(d=>{const p=d.pbrMetallicRoughness||{},b=p.baseColorFactor||[1,1,1,1],color=new T.Color().fromArray(b),outline=d.name?.startsWith('Tinta marrom');
  const m=outline?new T.MeshBasicMaterial({color,side:T.FrontSide,toneMapped:false}):new T.MeshStandardMaterial({color,map:textures[p.baseColorTexture?.index]||null,side:d.doubleSided?T.DoubleSide:T.FrontSide,roughness:p.roughnessFactor??.76,metalness:p.metallicFactor??0});
  m.name=d.name||'';return m;
 });
 const ms=j.meshes.map(mesh=>mesh.primitives.map(p=>{
  if(p.mode!=null&&p.mode!==4)throw new Error('Primitiva incompatível');
  const g=new T.BufferGeometry();g.userData.shared=true;
  for(const [k,i] of Object.entries(p.attributes))if(keys[k])g.setAttribute(keys[k],attr(i));
  if(p.indices!=null)g.setIndex(attr(p.indices));
  const m=mats[p.material].clone();m.vertexColors=!!g.attributes.color;
  return {g,m};
 }));
 const nodes=j.nodes.map((d,i)=>{
  const ps=ms[d.mesh]||[];let o;
  if(ps.length===1)o=new T.Mesh(ps[0].g,ps[0].m);
  else {o=new T.Group();for(const p of ps)o.add(new T.Mesh(p.g,p.m))}
  o.name='henPart'+i;o.userData.originalName=d.name||'';
  if(d.translation)o.position.fromArray(d.translation);if(d.rotation)o.quaternion.fromArray(d.rotation);if(d.scale)o.scale.fromArray(d.scale);
  const shadow=m=>{if(m.isMesh){m.castShadow=!d.name?.startsWith('Traço');m.receiveShadow=m.castShadow;}};
  shadow(o);o.children.forEach(shadow);return o;
 });
 j.nodes.forEach((d,i)=>{for(const k of d.children||[])nodes[i].add(nodes[k])});
 const root=new T.Group();root.name='approved-hen-cartoon';for(const i of j.scenes[j.scene||0].nodes)root.add(nodes[i]);
 // Numerical animation paths use sanitized identities instead of Blender's display names.
 const walk=j.animations.find(a=>a.name==='Caminhada');
 if(!walk)throw new Error('Animação da galinha ausente');
 const tracks=walk.channels.map(c=>{
  const s=walk.samplers[c.sampler],property=props[c.target.path],Track=property==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
  return new Track(nodes[c.target.node].name+'.'+property,attr(s.input).array,attr(s.output).array);
 });
 return {root,walk:new T.AnimationClip('Caminhada',-1,tracks)};
}
export function preloadCoopHen(){
 if(!pending&&typeof window!=='undefined')pending=fetch(new URL('./galinha-fox.glb?v=0.58.3',import.meta.url)).then(r=>{if(!r.ok)throw Error('Arte não carregada');return r.arrayBuffer()}).then(readCoopHen).then(r=>asset=r).catch(error=>{console.warn('Usando modelo reserva da galinha',error);return null});
 return pending;
}
export function setCoopHenAssetForTest(a){asset=a}
export function borrowCoopHen(){
 if(!asset)return null;
 const model=asset.root.clone(true),mixer=new T.AnimationMixer(model),action=mixer.clipAction(asset.walk).play();
 mixer.setTime(0);
 return {model,mixer,action,duration:asset.walk.duration};
}
