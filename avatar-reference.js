import * as T from './three.module.js';
import {referenceHeroData as pack} from './avatar-reference-data.js?v=0.58.6';
const scale=.815;
const decode=txt=>{const a=atob(txt),p=new Uint8Array(a.length);for(let i=0;i<p.length;i++)p[i]=a.charCodeAt(i);return p.buffer};
const lerp=T.MathUtils.lerp,smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
let geometry=null,atlas=null,waiting=null,ready=false;

export function supportsReferenceProfile(p){
 return (p.sex===undefined||p.sex==='male')&&(p.hat===undefined||p.hat==='cap')&&(p.outfit===undefined||p.outfit==='overalls');
}
export function referenceSkinWeights(x,y,z){
 const arm=smooth(Math.abs(x),.215,.340)*smooth(z,-.13,.006)*(1-smooth(y,1.10,1.20))*smooth(y,.389,.48);
 const head=smooth(y,1.141,1.295),stride=(1-smooth(y,.437,.617))*(1-arm);
 // Maintain a continuous sock at the boot cuff and flex knee/shoulder instead of splitting geometry.
 const shin=1-smooth(y,.240,.327),foot=1-smooth(y,.108,.191),offset=x>=0?7:4;
 const r=[[0,(1-head)*Math.max(0,1-arm-stride)],[1,head],[x>=0?3:2,(1-head)*arm],
          [offset,(1-head)*stride*(1-shin)],[offset+1,(1-head)*stride*shin*(1-foot)],
          [offset+2,(1-head)*stride*shin*foot]].sort((a,b)=>b[1]-a[1]).slice(0,4);
 const sum=r.reduce((s,p)=>s+p[1],0);return r.map(([i,w])=>[i,w/Math.max(1e-8,sum)]);
}
export function referenceGeometry(){
 if(geometry)return geometry;
 const quant=new Int16Array(decode(pack.p)),idx=new Uint16Array(decode(pack.i)),vis=new Uint8Array(decode(pack.w));
 const p=new Float32Array(quant.length),bi=new Uint16Array(quant.length/3*4),bw=new Float32Array(bi.length);
 for(let i=0;i<p.length;i++)p[i]=quant[i]/8192;
 for(let i=0;i<quant.length/3;i++)referenceSkinWeights(p[i*3],p[i*3+1],p[i*3+2]).forEach(([n,w],j)=>{bi[i*4+j]=n;bw[i*4+j]=w});
 geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(p,3));geometry.setIndex(new T.BufferAttribute(idx,1));
 geometry.setAttribute('heroVisibility',new T.BufferAttribute(vis,4,true));
 geometry.setAttribute('skinIndex',new T.BufferAttribute(bi,4));geometry.setAttribute('skinWeight',new T.BufferAttribute(bw,4));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.userData.shared=true;return geometry;
}
export function preloadReferenceHero(){
 if(waiting||typeof window==='undefined'||typeof Image==='undefined')return waiting;
 waiting=new Promise(resolve=>{
  // Art is optional at boot; keep the existing rig visible on slow connections or decode failure.
  const load=new T.TextureLoader();
  atlas=load.load(new URL('./fazendeiro-referencia.webp?v=0.58.6',import.meta.url).href,t=>{
   t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.anisotropy=4;atlas=t;ready=true;resolve(t);
  },undefined,e=>{console.warn('Fazendeiro de referência indisponível; usando aparência reserva.',e);resolve(null)});
 });
 return waiting;
}
function material(uniforms){
 const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.78,metalness:0});
 m.name='Fazendeiro • acabamento das referências';
 m.customProgramCacheKey=()=> 'harvest-reference-hero:mesh-skin-atlas-1';
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=shader.vertexShader
   .replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>\nattribute vec4 heroVisibility;\nvarying vec4 vHeroWeight;\nvarying vec3 vHeroBind;')
   .replace('#include <uv_vertex>','#include <uv_vertex>\nvHeroWeight=heroVisibility;vHeroBind=position;');
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <map_pars_fragment>',`#include <map_pars_fragment>
 uniform sampler2D heroReferenceAtlas;
 uniform vec3 heroHairTint,heroShirtTint,heroOverallsTint;
 varying vec4 vHeroWeight;
 varying vec3 vHeroBind;
 vec2 heroPixel(float x,float z,vec3 calib,vec2 offsets,vec2 dims){
  vec2 p=clamp(vec2(calib.x+x*calib.z,calib.y-z*calib.z),vec2(.5),dims-vec2(1.5));
  return vec2((p.x+offsets.x+.5)/768.,1.-(p.y+offsets.y+.5)/1280.);
 }`)
   .replace('#include <map_fragment>',`#include <map_fragment>
 vec3 rp=vec3(vHeroBind.x/.815,-vHeroBind.z/.815,vHeroBind.y/.815+${pack.ground.toFixed(8)});
 vec4 rw=max(vHeroWeight,vec4(.00008));rw/=dot(rw,vec4(1.));
 vec3 c0=texture2D(heroReferenceAtlas,heroPixel(rp.x,rp.z,vec3(172.5,614.,237.8),vec2(0.,0.),vec2(${pack.size[0][0]}.0,${pack.size[0][1]}.0))).rgb;
 vec3 c1=texture2D(heroReferenceAtlas,heroPixel(-rp.x,rp.z,vec3(162.,614.,237.7),vec2(384.,0.),vec2(${pack.size[1][0]}.0,${pack.size[1][1]}.0))).rgb;
 vec3 c2=texture2D(heroReferenceAtlas,heroPixel(rp.y,rp.z,vec3(109.6,611.,236.6),vec2(0.,640.),vec2(${pack.size[2][0]}.0,${pack.size[2][1]}.0))).rgb;
 vec3 c3=texture2D(heroReferenceAtlas,heroPixel(-rp.y,rp.z,vec3(197.,611.,233.1),vec2(384.,640.),vec2(${pack.size[3][0]}.0,${pack.size[3][1]}.0))).rgb;
 vec3 refPigment=c0*rw.x+c1*rw.y+c2*rw.z+c3*rw.w;
 float hr=(1.-smoothstep(.14,.24,refPigment.r))*smoothstep(1.16,1.29,vHeroBind.y)*(1.-smoothstep(1.61,1.73,vHeroBind.y))*max(1.-smoothstep(-.035,.14,vHeroBind.z),smoothstep(.19,.28,abs(vHeroBind.x)));
 float sl=smoothstep(.38,.52,refPigment.r)*(1.-smoothstep(1.09,1.17,vHeroBind.y))*smoothstep(.56,.66,vHeroBind.y)*smoothstep(.16,.25,abs(vHeroBind.x))*(1.-smoothstep(refPigment.r*.14,refPigment.r*.29+.001,refPigment.r-refPigment.g));
 float ol=smoothstep(.008,.045,refPigment.b-refPigment.g)*smoothstep(.26,.39,vHeroBind.y)*(1.-smoothstep(1.02,1.13,vHeroBind.y));
 refPigment*=mix(vec3(1.),heroHairTint,hr)*mix(vec3(1.),heroShirtTint,sl)*mix(vec3(1.),heroOverallsTint,ol);
 diffuseColor.rgb*=refPigment;`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=refPigment*.14;');
 };
 return m;
}
const clampTint=n=>T.MathUtils.clamp(n,.16,3.8);
function tint(uniform,wanted,origin){
 if(!/^#[0-9A-F]{6}$/i.test(wanted||'')||wanted.toLowerCase()===origin){
  uniform.set(1,1,1);return;}
 const base=new T.Color(origin),next=new T.Color(wanted);
 uniform.set(clampTint(next.r/Math.max(.030,base.r)),clampTint(next.g/Math.max(.030,base.g)),clampTint(next.b/Math.max(.030,base.b)));
}

export function registerReferenceHero(rig,profile){
 const {farmer,body,head,arms,legs,knees,feet}=rig;
 let style=profile, skin=null, uniforms=null;
 // Capture legacy renderables only. Equipment that game.js adds later is untouched.
 const old=[];farmer.traverse(o=>{if(o.isMesh)old.push([o,o.visible])});
 const styleApply=p=>{
  style=p;
  if(farmer.userData.tonModelActive){if(skin)skin.visible=false;return;}
  const enabled=ready&&!!skin&&supportsReferenceProfile(style);
  if(skin)skin.visible=enabled;
  for(const [o,was] of old)o.visible=enabled?false:was;
  if(enabled){
   uniforms.heroReferenceAtlas.value=atlas;
   tint(uniforms.heroHairTint.value,p.hairColor,'#6c492d');
   tint(uniforms.heroShirtTint.value,p.shirtColor,'#eee7d3');
   tint(uniforms.heroOverallsTint.value,p.clothesColor,'#777181');
  }
 };
 const started=preloadReferenceHero();
 if(!started&&!ready)return styleApply; // DOM-less test tools preserve original rig.
 if(typeof window!=='undefined'||ready){
  const joints=[body,head,arms[0],arms[1],legs[0],knees[0],feet[0],legs[1],knees[1],feet[1]];
  const bones=joints.map((joint,i)=>{const n=new T.Bone();n.name='FAZENDEIRO_'+i;joint.add(n);return n});
  uniforms={heroReferenceAtlas:{value:atlas},heroHairTint:{value:new T.Vector3(1,1,1)},heroShirtTint:{value:new T.Vector3(1,1,1)},heroOverallsTint:{value:new T.Vector3(1,1,1)}};
  skin=new T.SkinnedMesh(referenceGeometry(),material(uniforms));skin.name='fazendeiro-da-referencia';skin.visible=false;skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;body.add(skin);
  farmer.updateWorldMatrix(true,true);skin.bind(new T.Skeleton(bones));
  started?.then(()=>styleApply(style));
 }
 styleApply(profile);return styleApply;
}
