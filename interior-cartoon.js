/* Painted timber for the diorama interiors. This pass is cosmetic only. */
import * as T from './three.module.js';

const N=256;
const frac=n=>n-Math.floor(n);
const pick=n=>frac(Math.sin(n*19.371+42.71)*41562.117);
const PAINT_CACHE=new WeakMap();
const UV_CACHE=new WeakMap();
let pigment;

function texture(){
 if(pigment)return pigment;
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=c.height=N;
 const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#808080';g.fillRect(0,0,N,N);
 const paints=['#31313135','#4e4e4e2f','#f6f6f65a','#a7a7a749','#d0d0d035'];
 for(let i=0;i<39;i++){
  const y=pick(i+10)*N,x0=pick(i+23)*-31,x1=69+pick(i+66)*198;
  const y0=y+(pick(i+431)-.5)*13;
  g.fillStyle=paints[i%paints.length];g.beginPath();g.moveTo(x0,y0);
  g.bezierCurveTo(x0+(x1-x0)*.43,y0+10,x1*.68,y0-12,x1,y0+1);
  g.bezierCurveTo(x1*.74,y0+4,x0+(x1-x0)*.23,y0+17,x0,y0+8);
  g.closePath();g.fill();
 }
 // Thin hand-painted fibers are broken into small tapered segments, with a dry brush highlight.
 for(let i=0;i<51;i++){
  const x=pick(i+211)*N,y=pick(i+87)*N,w=16+pick(i+520)*80,sy=pick(i+491)*4-2;
  g.strokeStyle=i%6===0?'#29292983':i%3===0?'#f5f5f5a0':'#3e3e3e57';
  g.lineWidth=.6+pick(i+720)*1.55;g.lineCap='round';g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x+w*.31,y+sy,x+w*.73,y-sy*.65,x+w,y+sy*.45);g.stroke();
 }
 for(const [x,y,r] of [[48,61,1],[181,179,.78],[121,119,.59],[220,232,.67]]){
  for(let i=0;i<3;i++){
   g.strokeStyle=i?'#35353570':'#1f1f1fa2';g.lineWidth=(i?.8:1.45)*r;
   g.beginPath();g.ellipse(x+i*.61,y,(9+i*5)*r,(2.8+i*2.9)*r,-.12,0,Math.PI*2);g.stroke();
  }
 }
 pigment=new T.CanvasTexture(c);pigment.name='interior-cartoon-dry-brush';pigment.colorSpace=T.NoColorSpace;
 pigment.wrapS=pigment.wrapT=T.RepeatWrapping;pigment.anisotropy=2;
 return pigment;
}

function painted(source,map){
 if(PAINT_CACHE.has(source))return PAINT_CACHE.get(source);
 const m=source.clone();m.name='Pinceladas sobre a madeira · '+(source.name||source.color.getHexString());
 // Keep the original albedo, uniform color, bump, roughness and specular unchanged.
 // A centered one-channel brush mask adds value only: 128 is the exact neutral value.
 m.onBeforeCompile=shader=>{
  shader.uniforms.harvestBrush={value:map};
  shader.vertexShader=shader.vertexShader.replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>\nattribute vec2 harvestPaintUv;\nvarying vec2 vHarvestPaint;').replace('#include <uv_vertex>','#include <uv_vertex>\nvHarvestPaint=harvestPaintUv;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_pars_fragment>','#include <map_pars_fragment>\nuniform sampler2D harvestBrush;\nvarying vec2 vHarvestPaint;').replace('#include <map_fragment>','#include <map_fragment>\nfloat harvestMark=texture2D(harvestBrush,vHarvestPaint).r-0.50196078;\ndiffuseColor.rgb *= 1.0 + harvestMark * 0.48;');
 };
 m.customProgramCacheKey=()=> 'harvestao-neutral-brush-2';
 m.userData={...m.userData,interiorPaintedTimber:true,regionOwned:false};
 PAINT_CACHE.set(source,m);return m;
}
function grainBox(old,scale,phase=0){
 let cases=UV_CACHE.get(old);if(!cases)UV_CACHE.set(old,cases=new Map());
 if(!old.boundingBox)old.computeBoundingBox();
 if(!old.boundingBox||old.boundingBox.isEmpty())return old;
 const bounds=old.boundingBox,shift=bounds.min.toArray(),size=bounds.getSize(new T.Vector3()).toArray();
 const dimensions=size.map((d,i)=>d*Math.abs(scale.getComponent(i)));
 if(dimensions.some(v=>v<.007||!Number.isFinite(v)))return old;
 const q=dimensions.map(d=>Math.max(.08,Math.round(d*7)/7));
 const sig=q.join('/')+':'+phase;
 if(cases.has(sig))return cases.get(sig);
 // The visible grain follows the longest axis on each face. Repetition is in physical units, not stretched end to end.
 const geo=old.clone(),a=geo.getAttribute('position'),n=geo.getAttribute('normal'),u=new T.BufferAttribute(new Float32Array(a.count*2),2);
 if(!a||!n||!u)return old;
 for(let i=0;i<a.count;i++){
  const normal=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
  const out=normal.indexOf(Math.max(...normal)),p=[a.getX(i),a.getY(i),a.getZ(i)];
  const along=[0,1,2].filter(j=>j!==out).sort((x,y)=>q[y]-q[x]);
  const [s,t]=along;u.setXY(i,(p[s]-shift[s])/size[s]*Math.max(.24,q[s]/1.71)+.07*out+phase*.173,(p[t]-shift[t])/size[t]*Math.max(.15,q[t]/.89)+.09*out+phase*.241);
 }
 // This geometry is a reusable source for the region baker. Do not dispose it with a visited room.
 geo.setAttribute('harvestPaintUv',u);geo.userData.shared=true;cases.set(sig,geo);
 return geo;
}
const curvesCache=new WeakMap();
const INK=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
function addSelectedContours(region){
 if(!region.dynamic)return 0;
 const pos=[],colors=[],v=new T.Vector3(),ig=new T.Color();let count=0;
 region.fixed.traverse(o=>{
  if(count>=38||!o.isMesh||!o.material?.userData.interiorPaintedTimber||o.geometry.type!=='BoxGeometry')return;
  const q=o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale);const d=[Math.abs(q.x),Math.abs(q.y),Math.abs(q.z)].sort((a,b)=>a-b);
  if(d[0]<.105||d[1]<.29||d[2]>2.05)return;
  // Crisp outline only on a few legible pieces, never room silhouettes or tiny slats.
  let core=curvesCache.get(o.geometry);
  if(!core){const g=new T.EdgesGeometry(o.geometry,48);core=g.getAttribute('position').array;curvesCache.set(o.geometry,core);g.dispose()}
  ig.copy(o.material.color).multiplyScalar(.40);count++;
  for(let i=0;i<core.length;i+=3){
   v.set(core[i]*1.003,core[i+1]*1.003,core[i+2]*1.003).applyMatrix4(o.matrixWorld);
   pos.push(v.x,v.y,v.z);colors.push(ig.r,ig.g,ig.b);
  }
 });
 if(!pos.length)return count;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const lines=new T.LineSegments(g,INK);lines.name='interior-contornos-seletivos';lines.renderOrder=2;region.dynamic.add(lines);return count;
}

const IS_LARGE_FLOOR=(o)=>o.scale.y<.27&&Math.abs(o.scale.x*o.scale.z)>12;
const roomLight={
 house:{sky:'#f5e8d4',bounce:'#9f957e',key:'#ffeacb',keyIntensity:1.47,fill:1.50},
 barn:{sky:'#f3e7d3',bounce:'#a89277',key:'#ffebcb',keyIntensity:1.46,fill:1.44},
 stable:{sky:'#ede8d8',bounce:'#8c927e',key:'#feebd1',keyIntensity:1.42,fill:1.46},
 toolroom:{sky:'#e7ebdf',bounce:'#858d7e',key:'#f4ecd5',keyIntensity:1.46,fill:1.45},
 mechanic:{sky:'#e4ece7',bounce:'#848d88',key:'#f1ead9',keyIntensity:1.37,fill:1.52},
 forge:{sky:'#f1e2d7',bounce:'#9f8177',key:'#ffe2c6',keyIntensity:1.52,fill:1.41},
};
const roomDefault={sky:'#eee9df',bounce:'#969783',key:'#f8edd9',keyIntensity:1.48,fill:1.51};
export const paintedRoomLight=id=>roomLight[id]||roomDefault;

export function decorateOtherInterior(region){
 if(!region?.indoors||region.id==='coop'||!region.fixed?.isObject3D||region.fixed.userData.interiorPaintPass)return region;
 const map=texture();if(!map)return region;
 let count=0;
 for(const root of [region.fixed,region.dynamic]){
  root?.traverse(o=>{
   const m=o.material;
   if(!o.isMesh||o.isInstancedMesh||!m?.isMeshStandardMaterial||!m.color||m.userData.seasonSurface!=='wood'||m.userData.interiorPaintedTimber||m.userData.regionOwned||m.transparent||IS_LARGE_FLOOR(o))return;
   if(o.geometry?.type!=='BoxGeometry'||o.geometry.userData.shared!==true)return;
   const phase=Math.floor(pick(o.position.x*7.71+o.position.y*39.31+o.position.z*5.43)*7);
   const g=grainBox(o.geometry,o.scale,phase);
   if(!g.hasAttribute('harvestPaintUv'))return;
   o.geometry=g;o.material=painted(m,map);count++;
  });
 }
 region.root?.updateMatrixWorld(true);
 region.fixed.userData.interiorPaintPass={paintedTimber:count,contours:addSelectedContours(region)};
 return region;
}
