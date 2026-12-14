import * as T from '../three.module.js';
import {tailorAtelierBoot} from './atelier-boot.js?v=0610';
import {DEFAULT_PROFILE,normalizeWardrobe} from '../profile-rules.js?v=0609';
export const ATELIER_LOOKS=Object.freeze({summer:'Verao','winter-concept':'Inverno',rain:'Chuva',camping:'Exploracao'});
const HATS={straw:'Safari',beanie:'Touca',ushanka:'Ushanka',bucket:'Bucket',fieldcap:'BoneCampo',reversecap:'BoneOriginal'};
export function atelierSelection(p={}){
 const look=normalizeWardrobe(p),who=look.sex==='female'?'Fazendeira':'Fazendeiro';
 const extra=ATELIER_LOOKS[look.outfit]??null,hat=look.hat;
 const pick=HATS[hat];
 // The handmade outfits and original head can take every hat or no hat.
 // 'cap' preserves the fitting from the delivered outfit, or the original cap on the base.
 const accessory=hat==='cap'?who+'_BoneOriginal.glb':pick?(pick==='BoneOriginal'?'':'Chapeus/')+who+'_'+pick+'.glb':null;
 return {body:who+'_'+(extra??'SemBone')+'.glb',accessory,embedded:false,who};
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
const tintKeys={hair:'hairColor',hairAtlas:'hairColor',shirt:'clothesColor',clothes:'clothesColor',hat:'hatColor'};
const braidName=n=>/^ftranca/.test(norm(n));
const strandMaterial=n=>/^(louro|trigo|mel|cacau|canela|cafe)\d*$/.test(n);
function garmentName(n){return Boolean(colorRole(n,'',true));}
function hairDye(m,atlas){
 const dye={tone:{value:new T.Color(1,1,1)},amount:{value:0}};
 m.userData.foxHairDye=dye;
 m.customProgramCacheKey=()=>atlas?'fox-atelier-short-fringe-v2':'fox-atelier-hair-v2';
 m.onBeforeCompile=shader=>{
  shader.uniforms.foxAtelierDye=dye.tone;shader.uniforms.foxAtelierAmount=dye.amount;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 foxHairBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nfoxHairBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 foxHairBind;uniform vec3 foxAtelierDye;uniform float foxAtelierAmount;');
  const gate=atlas?[
   'vec3 p=foxHairBind;',
   'float warm=max(0.001,rgb.r-rgb.b);',
   'float straw=smoothstep(.028,.10,warm)*smoothstep(.345,.445,(rgb.g-rgb.b)/warm);',
   'float fringe=smoothstep(1.404,1.450,p.y);',
   'float side=smoothstep(.164,.234,abs(p.x))*smoothstep(1.150,1.225,p.y);',
   'float nape=(1.0-smoothstep(.105,.205,p.z))*smoothstep(1.19,1.24,p.y);',
   'float thread=straw*max(fringe,max(side,nape));'
  ].join('\n'):'float thread=1.0;';
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\n{vec3 rgb=diffuseColor.rgb;float grain=dot(rgb,vec3(.2126,.7152,.0722));\n'+gate+
   '\nvec3 dyed=foxAtelierDye*clamp(pow(max(grain,0.001)/.32,.71),.19,1.62);diffuseColor.rgb=mix(rgb,dyed,foxAtelierAmount*thread);}');
 };
 return dye;
}
function colorRole(n,m,asName=false){
 n=norm(n);m=norm(m);
 if(hatName(n))return 'hat';
 if(/(trajeoriginal)/.test(n))return 'clothes';
 if(/^frostoemechas/.test(n))return 'hairAtlas';
 if(/(tranca|cabelo|reparticao)/.test(n)&&!/(rosto)/.test(n))return asName||strandMaterial(m)?'hair':null;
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
// The two faces have painted eyes in different positions in bind space.
// Keep the old hair tint and lighting, moving a curved upper lid down over
// the iris. A scalar uniform is shared by the face primitives only.
function sleepLids(material,female,closed){
 const previous=material.onBeforeCompile,base=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>base+'-sleep-eyes-'+female;
 material.onBeforeCompile=(shader,renderer)=>{
  previous.call(material,shader,renderer);
  shader.uniforms.foxClose=closed;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lidPoint;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nlidPoint=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lidPoint; uniform float foxClose;')
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    if(foxClose>0.001&&lidPoint.z>0.105){
     vec2 uv=(vec2(abs(lidPoint.x),lidPoint.y)-${female?'vec2(.129,1.292)':'vec2(.105,1.321)'})/${female?'vec2(.091,.080)':'vec2(.055,.060)'};
     float lid=1.0-smoothstep(.92,1.07,length(uv));
     float x=uv.x+${female?'.055':'.0'};
     float arc=-.15+.29*x*x;
     float closeY=mix(1.18,-1.12,foxClose)+.10*x*x;
     float cover=lid*smoothstep(closeY-.12,closeY+.10,uv.y);
     vec3 skin=${female?'vec3(.962,.518,.391)':'vec3(1.,.565,.419)'};
     diffuseColor.rgb=mix(diffuseColor.rgb,skin*(.97+.035*uv.y),cover);
     float ink=1.-smoothstep(.076,.145,abs(uv.y-arc));
     ink*=1.-smoothstep(.62,.82,abs(x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.024,.014),ink*smoothstep(.4,.83,foxClose));
    }
   `);
 };
}
function prepare(scene,source,accessory=false){
 const closed={value:0};
 scene.updateMatrixWorld(true);
 const links=[],paint=[],hats=[],braids=[],fit=[],originals=new Set();
 scene.traverse(o=>{
  if(o.isBone){
   const n=norm(o.name),hair=/^tranca([012])(-?1)$/.exec(n);
   const from=source.get(n);
   if(from||hair){const axis=o.getWorldQuaternion(new T.Quaternion());links.push({o,from,hair,axis,inverse:axis.clone().invert(),rest:o.quaternion.clone()});}
  }
  if(!o.isMesh)return;
  o.frustumCulled=false;o.castShadow=true;
  let name=o.name;
  for(let p=o.parent;p&&p!==scene;p=p.parent)if(garmentName(p.name)){name=p.name;break;}
  if(!accessory&&!tailorAtelierBoot(o,norm(o.name))&&o.parent?.isGroup)tailorAtelierBoot(o,norm(o.parent.name));
  if(!accessory&&hatName(name))hats.push(o);
  if(!accessory&&braidName(name))braids.push(o);
  if(o.morphTargetDictionary)for(const [k,i] of Object.entries(o.morphTargetDictionary))if(norm(k).includes('acomodarsobchapeu'))fit.push([o,i]);
  const set=m=>{
   const role=colorRole(name,m.name),face=/^[fm]rostoemechas/.test(norm(o.name));
   if(!role&&!face)return m;
   originals.add(m);const c=m.clone(),base=m.color.clone();
   const dye=role==='hair'||role==='hairAtlas'?hairDye(c,role==='hairAtlas'):null;
   if(face)sleepLids(c,norm(o.name)[0]==='f',closed);
   if(role)paint.push({c,base,role,dye});return c;
  };
  o.material=Array.isArray(o.material)?o.material.map(set):set(o.material);
 });
 // Originals may be shared with an unmodified primitive.
 scene.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())originals.delete(m)});
 originals.forEach(m=>m.dispose());
 if(links.filter(l=>l.from).length!==24)throw Error('O traje não tem os 24 ossos compatíveis');
 return {scene,links,paint,hats,braids,fit,closed};
}
export function installAtelier(group,skeleton,onReady,{request=typeof window==='undefined'?null:load}={}){
 const source=new Map(skeleton.bones.slice(0,24).map(b=>[norm(b.name),b]));
 const root=new T.Group();root.name='fox-atelier';root.visible=false;group.add(root);
 let current=null,desired=null,serial=0,profile={},pending=null;
 function same(a,b){return !!a&&!!b&&a.body===b.body&&a.accessory===b.accessory;}
 function visibility(){
  if(!current||!desired){root.visible=false;onReady(false);return false;}
  const match=same(current.spec,desired),spec=match?desired:current.spec;
  // Keep the already loaded new model visible while the next combination loads.
  root.visible=true;
  for(const h of current.body.hats)h.visible=spec.embedded;
  for(const braid of current.body.braids)braid.visible=profile.braids!==false;
  for(const [m,i] of current.body.fit)m.morphTargetInfluences[i]=Number(spec.embedded||!!current.extra);
  for(const entry of [current.body,current.extra]){
   if(!entry)continue;
   for(const {c,base,role,dye} of entry.paint){
    const key=tintKeys[role],v=profile[key],user=profile[key+'Custom']||v!==DEFAULT_PROFILE[key];
    c.color.copy(base);
    if(dye){dye.amount.value=Number(Boolean(user&&/^#[0-9a-f]{6}$/i.test(v??'')));if(dye.amount.value)dye.tone.value.set(v);continue;}
    if(/^#[0-9a-f]{6}$/i.test(v??'')&&user){
     const target=new T.Color(v);
     if(c.map){
      // Keep the texture's cloth and stitching contrast while recoloring the dyeable surfaces.
      c.color.copy(target).lerp(new T.Color(1,1,1),.26);
     }else c.color.copy(target).multiplyScalar(T.MathUtils.clamp((base.r+base.g+base.b)/.9,.58,1.18));
    }
   }
  }
  onReady(true);return match;
 }
 function set(p,enabled){
  profile=p;desired=enabled&&request?atelierSelection(p):null;
  const spec=desired;
  if(!spec){serial++;pending=null;visibility();return Promise.resolve(false);}
  if(visibility()){if(pending&&!same(pending.spec,spec)){serial++;pending=null;}return Promise.resolve(true);}
  if(pending&&same(pending.spec,spec))return pending.promise;
  const ticket=++serial,keepBody=current?.spec.body===spec.body?current.body:null,
    keepHat=spec.accessory&&current?.spec.accessory===spec.accessory?current.extra:null;
  const promise=Promise.allSettled([keepBody?keepBody.scene:request(spec.body),spec.accessory?(keepHat?keepHat.scene:request(spec.accessory)):null]).then(result=>{
   const scenes=result.map(r=>r.status==='fulfilled'?r.value:null);
   const clean=()=>{if(!keepBody)dispose(scenes[0]);if(!keepHat)dispose(scenes[1]);};
   if(ticket!==serial){clean();return false;}
   pending=null;
   try{
    if(!scenes[0]||spec.accessory&&!scenes[1])throw Error('Arquivo de traje ou chapéu indisponível');
    const body=keepBody??prepare(scenes[0],source),extra=keepHat??(scenes[1]?prepare(scenes[1],source,true):null);
    if(!keepBody){dispose(current?.body.scene);root.add(body.scene);}
    if(!keepHat){dispose(current?.extra?.scene);if(extra)root.add(extra.scene);}
    current={spec,body,extra};return visibility();
   }catch(err){clean();console.warn('Ateliê 3D:',err);return false;}
  });
  pending={spec,promise};return promise;
 }
 function sync(motion,eyes=0){
  if(!root.visible)return;
  for(const entry of [current.body,current.extra]){
   if(!entry)continue;
   entry.closed.value=eyes;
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
