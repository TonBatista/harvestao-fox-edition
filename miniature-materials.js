import {weatherSoil} from './ground-weathering.js?v=0.55.0';
import * as T from './three.module.js';
const sources=new Map(),maps=new Map(),painted=new Map();
const materialSize=768;
export async function loadMiniatureMaterials(){
 const definitions=[['./material-atlas-v07.png',['earth','bark','moss','leaf']],['./cottage-atlas-v07.png',['stone','wood','clay','fabric']]];
 // Decode atlases one at a time so phones do not hold both full images in memory.
 for(const [url,names] of definitions){
  const img=new Image();
  try{
   await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{img.onload=img.onerror=null;img.src='';reject(new Error('Tempo de carregamento: '+url))},20000);img.onload=()=>{clearTimeout(timer);resolve()};img.onerror=()=>{clearTimeout(timer);reject(new Error('Imagem indisponível: '+url))};img.src=new URL(url,import.meta.url).href});
   names.forEach((name,i)=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=materialSize;const q=canvas.getContext('2d',{willReadFrequently:true});q.drawImage(img,(i%2)*img.width/2,Math.floor(i/2)*img.height/2,img.width/2,img.height/2,0,0,materialSize,materialSize);sources.set(name,canvas)});
  }finally{img.onload=img.onerror=null;img.src=''}
 }
}
export function miniatureTexture(kind,repeat=1){
 const key=kind+repeat;if(maps.has(key))return maps.get(key);
 // UV scale only changes the sampler transform. Keep a pristine template
 // so each repeat gets independent settings but shares the painted source.
 if(painted.has(kind)){
  const map=painted.get(kind).clone();
  map.repeat.set(repeat,repeat);maps.set(key,map);return map;
 }
 const original=sources.get(kind==='tilled'?'earth':kind);if(!original)return null;
 const c=document.createElement('canvas');c.width=c.height=materialSize;const q=c.getContext('2d',{willReadFrequently:true});q.scale(materialSize/768,materialSize/768);
 q.filter=kind==='earth'?'contrast(.55) brightness(1.08) saturate(.55) blur(1.1px)':kind==='tilled'?'contrast(.72) brightness(.94) saturate(.65)':kind==='moss'?'contrast(.88) brightness(1.16) saturate(1.05)':kind==='leaf'?'brightness(1.15) saturate(.85)':'none';q.drawImage(original,0,0,768,768);q.filter='none';
 if(kind==='earth'){
  // Compact garden soil: soft clods underneath a fine granular surface.
  q.fillStyle='#947b5b77';q.fillRect(0,0,768,768);
  let seed=4271;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<12500;i++){const x=random()*768,y=random()*768,r=.35+random()*1.5;q.fillStyle=i%3?'#2e241b12':'#e1cba21c';q.beginPath();q.ellipse(x,y,r,r*(.45+random()*.6),random()*6.28,0,6.28);q.fill()}
 }
 if(['earth','tilled','moss'].includes(kind))weatherSoil(q,768,kind);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(repeat,repeat);map.anisotropy=8;painted.set(kind,map.clone());maps.set(key,map);return map;
}
export function contactTexture(){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#202416b0');g.addColorStop(.38,'#20241670');g.addColorStop(1,'#20241600');q.fillStyle=g;q.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
export function soilEdgeTexture(width=.22){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),im=q.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const edge=Math.max(Math.abs(x/127*2-1),Math.abs(y/127*2-1)),jitter=Math.sin(x*.6+y*.4)*.017+Math.sin(y*.83-x*.2)*.015,v=255*T.MathUtils.smoothstep(1-edge+jitter,0,width);const i=(y*128+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}q.putImageData(im,0,0);return new T.CanvasTexture(c)}

// The game and HUD remain sharp around the player; only the scene goes through the lens.
export function miniatureLens(renderer){
 renderer.info.autoReset=false;
 // Only unsupported GPUs need direct rendering; phones otherwise keep the full lens.
 if(!renderer.extensions.has('EXT_color_buffer_float'))return {render(world,view){renderer.info.reset();renderer.setRenderTarget(null);renderer.render(world,view)}};
 const drawingSize=new T.Vector2();
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:2,depthTexture:new T.DepthTexture(1,1)});
 const uniforms={sceneMap:{value:target.texture},depthMap:{value:target.depthTexture},pixel:{value:new T.Vector2(1,1)},depthRange:{value:99.9},blurScale:{value:1},coopGrade:{value:0}};
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 vUv;uniform sampler2D sceneMap,depthMap;uniform vec2 pixel;uniform float depthRange,blurScale,coopGrade;
 float depthAt(vec2 uv){return texture2D(depthMap,uv).r*depthRange;}
 void main(){
  float z=depthAt(vUv);vec2 slope=vec2(dFdx(z),dFdy(z));float ao=0.;
  for(int i=0;i<4;i++){float a=float(i)*2.399963;vec2 offset=vec2(cos(a),sin(a))*(3.+float(i)*(2.5+.33*coopGrade));float delta=z+dot(slope,offset)-depthAt(vUv+offset*pixel);ao+=smoothstep(.025,.10,delta)*(1.-smoothstep(.15,.65,delta));}
  float coc=smoothstep(.22,.49,abs(vUv.y-.51))*3.0*blurScale;
  vec3 color=texture2D(sceneMap,vUv).rgb*2.;float total=2.;
  if(coc>.01)for(int i=0;i<6;i++){float a=float(i)*2.399963;vec2 offset=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/6.)*coc;float other=depthAt(vUv+offset*pixel);float weight=1.-smoothstep(1.,3.,abs(other-z));color+=texture2D(sceneMap,vUv+offset*pixel).rgb*weight;total+=weight;}
  color/=total;color*=1.-ao*mix(.09,.18,coopGrade);float vignette=1.-mix(.10,.23,coopGrade)*smoothstep(.32,.72,length((vUv-.5)*vec2(.85,1.)));
  gl_FragColor=vec4(color*vignette,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const scene=new T.Scene();scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material));const camera=new T.Camera();let width=0,height=0;
 return {render(world,view,coop=false){renderer.info.reset();uniforms.coopGrade.value=coop?1:0;const size=renderer.getDrawingBufferSize(drawingSize);if(width!==size.x||height!==size.y){width=size.x;height=size.y;target.setSize(width,height);uniforms.pixel.value.set(1/width,1/height);uniforms.blurScale.value=height/900}uniforms.depthRange.value=view.far-view.near;renderer.setRenderTarget(target);renderer.render(world,view);renderer.setRenderTarget(null);renderer.render(scene,camera)}};
}
