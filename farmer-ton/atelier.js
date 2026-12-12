import * as T from '../three.module.js';
import {DEFAULT_PROFILE} from '../profile-rules.js';
export const ATELIER_LOOKS=Object.freeze({summer:'Verao','winter-concept':'Inverno',rain:'Chuva',camping:'Exploracao'});
const HATS={straw:'Safari',beanie:'Touca',ushanka:'Ushanka',bucket:'Bucket',fieldcap:'BoneCampo',reversecap:'BoneOriginal'};
export function atelierSelection(p={}){
 if(p.avatarModel==='classic')return null;
 const who=p.sex==='female'?'Fazendeira':'Fazendeiro',hat=p.hat??'cap';
 const extra=Object.hasOwn(ATELIER_LOOKS,p.outfit)?ATELIER_LOOKS[p.outfit]:null;
 if(!extra&&(p.outfit??'overalls')!=='overalls')return null;
 // Keep the established base avatar for existing cap profiles.
 if(!extra&&hat==='cap')return null;
 const chosen=HATS[hat];
 return {body:who+'_'+(extra??'SemBone')+'.glb',
  accessory:chosen?(chosen==='BoneOriginal'?'':'Chapeus/')+who+'_'+chosen+'.glb':null,
  embedded:Boolean(extra&&hat==='cap')};
}
const norm=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[ ._\u2022\u0007]/g,'');
const hatName=n=>/^(f|m)(chapeu|bone|carneira)/.test(norm(n));
const url=name=>new URL('./atelier-assets/'+name+'?v=1',import.meta.url).href;
let loaderPromise;
const load=async name=>{
 const loader=await (loaderPromise??=import('./vendor/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader()));
 return (await loader.loadAsync(url(name))).scene;
};
const qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion();
const euler=new T.Euler();
const tintKeys={hair:'hairColor',shirt:'shirtColor',clothes:'clothesColor'};
function colorRole(n,m){
 n=norm(n);m=norm(m);
 if(/(tran ca|tranca|cabelo|reparticao)/.test(n)&&!/(rosto)/.test(n))return 'hair';
 if(/(camisa|parka|impermeavel|anorak|colete|jaqueta|casaco|moletom)/.test(n)&&!/(pele|fivela|ferro|linha|vidro|la$)/.test(m))return /colete|parka|impermeavel|anorak|jaqueta|casaco|moletom/.test(n)?'clothes':'shirt';
 if(/(calca|bermuda)/.test(n)&&!/(fivela|couro|linha)/.test(m))return 'clothes';
 return null;
}
function dispose(scene){
 if(!scene)return;
 const geo=new Set(),mat=new Set(),tex=new Set(),rigs=new Set();
 scene.traverse(o=>{if(!o.isMesh)return;geo.add(o.geometry);if(o.skeleton)rigs.add(o.skeleton);
 for(const m of [o.material].flat()){mat.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
 });
 geo.forEach(g=>g.dispose());rigs.forEach(s=>s.dispose());mat.forEach(m=>m.dispose());
 tex.forEach(t=>{t.dispose();t.source?.data?.close?.();});
 scene.removeFromParent();
}
function prepare(scene,source,accessory=false){
 scene.updateMatrixWorld(true);
 const links=[],paint=[],hats=[],fit=[],originals=new Set();
 scene.traverse(o=>{
  if(o.isBone){
   const n=norm(o.name),hair=/^tranca([012])(-?1)$/.exec(n);
   const from=source.get(n);
   if(from||hair){const axis=o.getWorldQuaternion(new T.Quaternion());links.push({o,from,hair,axis,inverse:axis.clone().invert(),rest:o.quaternion.clone()});}
  }
  if(!o.isMesh)return;
  o.frustumCulled=false;o.castShadow=true;
  let name=o.name;
  for(let p=o.parent;p&&p!==scene;p=p.parent)if(colorRole(p.name,'')||hatName(p.name)){name=p.name;break;}
  if(!accessory&&hatName(name))hats.push(o);
  if(o.morphTargetDictionary)for(const [k,i] of Object.entries(o.morphTargetDictionary))if(norm(k).includes('acomodarsobchapeu'))fit.push([o,i]);
  const set=m=>{
   const role=colorRole(name,m.name);if(!role)return m;
   originals.add(m);const c=m.clone(),base=m.color.clone();paint.push({c,base,role});return c;
  };
  o.material=Array.isArray(o.material)?o.material.map(set):set(o.material);
 });
 // Originals may be shared with an unmodified primitive.
 scene.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())originals.delete(m)});
 originals.forEach(m=>m.dispose());
 if(links.filter(l=>l.from).length!==24)throw Error('O traje não tem os 24 ossos compatíveis');
 return {scene,links,paint,hats,fit};
}
export function installAtelier(group,skeleton,onReady,{request=typeof window==='undefined'?null:load}={}){
 const source=new Map(skeleton.bones.slice(0,24).map(b=>[norm(b.name),b]));
 const root=new T.Group();root.name='fox-atelier';root.visible=false;group.add(root);
 let current=null,desired=null,serial=0,profile={};
 function visibility(){
  const show=!!desired&&!!current&&current.spec.body===desired.body&&current.spec.accessory===desired.accessory;
  root.visible=show;
  if(show){
   for(const h of current.body.hats)h.visible=desired.embedded;
   for(const [m,i] of current.body.fit)m.morphTargetInfluences[i]=Number(desired.embedded||!!current.extra);
   for(const {c,base,role} of current.body.paint){
    const key=tintKeys[role],v=profile[key];
    c.color.copy(base);
    if(/^#[0-9a-f]{6}$/i.test(v??'')&&(profile[key+'Custom']||v!==DEFAULT_PROFILE[key])){
     if(c.map){const tone=new T.Color(v);c.color.copy(tone).lerp(new T.Color(1,1,1),.46);}
     else c.color.set(v).multiplyScalar(T.MathUtils.clamp((base.r+base.g+base.b)/.9,.64,1.12));
    }
   }
  }
  onReady(show);
 }
 async function set(p,enabled){
  profile=p;desired=enabled&&request?atelierSelection(p):null;
  const ticket=++serial;const spec=desired;
  visibility();
  if(!spec||root.visible)return;
  const reuse=current?.spec.body===spec.body?current.body:null;
  const result=await Promise.allSettled([reuse?Promise.resolve(reuse.scene):request(spec.body),spec.accessory?request(spec.accessory):null]);
  const scenes=result.map(r=>r.status==='fulfilled'?r.value:null);
  const clean=()=>{if(!reuse)dispose(scenes[0]);dispose(scenes[1]);};
  if(ticket!==serial){clean();return;}
  try{
   if(!scenes[0]||spec.accessory&&!scenes[1])throw Error('Arquivo de traje ou chapéu indisponível');
   const body=reuse??prepare(scenes[0],source),extra=scenes[1]?prepare(scenes[1],source,true):null;
   if(!reuse)dispose(current?.body.scene);dispose(current?.extra?.scene);
   if(!reuse)root.add(body.scene);if(extra)root.add(extra.scene);
   current={spec,body,extra};visibility();
  }catch(err){clean();console.warn('Ateliê 3D:',err);}
 }
 function sync(motion){
  if(!root.visible)return;
  for(const entry of [current.body,current.extra]){
   if(!entry)continue;
   for(const {o,from,hair,axis,inverse,rest} of entry.links){
    if(from)qa.copy(from.quaternion);
    else{
     const idx=+hair[1],side=hair[2]==='1'?2:0,h=motion?.hair;
     if(!h)continue;
     const a=h[side+(idx?1:0)];
     euler.set(a.x*(idx===1?.5:1),a.y*(idx===1?.5:1),a.z*(idx===1?.5:1));
     qa.setFromEuler(euler);
    }
    // Convert the local rotation from game axes to the Blender bone's bind axes.
    qb.copy(inverse).multiply(qa).multiply(axis);
    o.quaternion.copy(qc.copy(rest).multiply(qb));
   }
  }
 }
 return {set,sync,get visible(){return root.visible}};
}
