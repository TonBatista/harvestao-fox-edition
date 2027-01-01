// Shared pavement heights and the exact mesh ownership used by the renderer
// and actor grounding. Only public walk/kerb surfaces get raised; yards,
// gardens, building footprints and carriageway centres are left in place.
import {eastGap} from './plan7.js';
import {paving,walkUV} from './plan7-paving.js';
import {surfaces} from './block7-data.js';
import {districtPaving} from './district-paving.js';
import {joins,eastJunction} from './street-joins-629.js';
export {eastJunction};
export const inEastJunction=(x,z)=>x>=79.52&&x<=91.8&&z>=1.1&&z<=11.65;
const CELL=3,ROAD=.029,WALK=.105;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function joinedSurfaces(data,patch){
 const out={};
 for(const [kind,points] of Object.entries(data)){
  const p=patch?.[kind];if(!p){out[kind]=points;continue}
  const skip=new Set(p.remove),joined=[];
  for(let i=0;i<points.length;i+=12)if(!skip.has(i/12))for(let j=0;j<12;j++)joined.push(points[i+j]);
  for(const v of p.add)joined.push(v);out[kind]=joined;
 }
 return out;
}
// Extremely compressed mosaic UVs at a miter read as zebra stripes. Use
// matching neutral stone in those small corner inlays, not stretched waves.
function cleanMosaic(data){
 const walk=[],corner=[],p=data.walk||[];
 for(let i=0;i<p.length;i+=12){
  const [x,z,u,v,a,b,c,d,e,f,g,h]=p.slice(i,i+12),det=(a-x)*(f-z)-(e-x)*(b-z);
  const U=Math.abs(det)<1e-9?0:Math.hypot(((c-u)*(f-z)-(g-u)*(b-z))/det,((a-x)*(g-u)-(e-x)*(c-u))/det);
  const V=Math.abs(det)<1e-9?0:Math.hypot(((d-v)*(f-z)-(h-v)*(b-z))/det,((a-x)*(h-v)-(e-x)*(d-v))/det);
  if(Math.max(U,V)>.8){for(let j=0;j<12;j+=4)corner.push(p[i+j],p[i+j+1],p[i+j]/2.4,p[i+j+1]/2.4)}
  else for(let j=0;j<12;j++)walk.push(p[i+j]);
 }
 return {...data,walk,corner};
}
export const districtStreets=cleanMosaic(joinedSurfaces(districtPaving,joins.districtPaving)),westernStreets=cleanMosaic(joinedSurfaces(surfaces,joins.surfaces));
const rawCity=Object.fromEntries(Object.entries(paving).map(([kind,a])=>[kind,a.flatMap((v,i)=>i%2?[]:[v,a[i+1],kind==='walk'?walkUV[i]:v/(kind==='road'?2.35:2.76),kind==='walk'?walkUV[i+1]:a[i+1]/(kind==='road'?2.35:2.76)])]));
export const cityStreets=cleanMosaic(joinedSurfaces(rawCity,joins.city));
function indexed(data,kinds){
 const map=new Map(),key=(i,j)=>i+10000*j;
 for(const kind of kinds){
  const p=data[kind]||[];
  for(let i=0;i<p.length;i+=12){
   const a=p[i],b=p[i+1],c=p[i+4],d=p[i+5],e=p[i+8],f=p[i+9],det=(c-a)*(f-b)-(e-a)*(d-b);
   if(Math.abs(det)<1e-9)continue;
   const tri={kind,a,b,c,d,e,f,det};
   for(let x=Math.floor(Math.min(a,c,e)/CELL);x<=Math.floor(Math.max(a,c,e)/CELL);x++)
   for(let z=Math.floor(Math.min(b,d,f)/CELL);z<=Math.floor(Math.max(b,d,f)/CELL);z++){
    const k=key(x,z);if(!map.has(k))map.set(k,[]);map.get(k).push(tri);
   }
  }
 }
 return {cell:(x,z)=>map.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))||[],neighbours(x,z){const i=Math.floor(x/CELL),j=Math.floor(z/CELL),out=new Set();for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)for(const t of map.get(key(u,v))||[])out.add(t);return out}};
}
function bary(t,x,z){
 const u=((x-t.a)*(t.f-t.b)-(t.e-t.a)*(z-t.b))/t.det;
 const v=((t.c-t.a)*(z-t.b)-(x-t.a)*(t.d-t.b))/t.det;
 return u>=-1e-5&&v>=-1e-5&&u+v<=1.00001?[1-u-v,u,v]:null;
}
function segmentDistance(x,z,a,b,c,d){
 const dx=c-a,dz=d-b,h=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));
 return Math.hypot(x-a-h*dx,z-b-h*dz);
}
const cityRoad=indexed(cityStreets,['road']),westRoad=indexed(westernStreets,['road']),districtRoad=indexed(districtStreets,['road']),junctionRoad=indexed(eastJunction,['road']);
const roadFor=zone=>zone==='city'?cityRoad:zone==='west'?westRoad:zone==='junction'?junctionRoad:districtRoad;
function roadGap(zone,x,z){
 let d=3;
 for(const t of roadFor(zone).neighbours(x,z)){
  if(bary(t,x,z))return 0;
  d=Math.min(d,segmentDistance(x,z,t.a,t.b,t.c,t.d),segmentDistance(x,z,t.c,t.d,t.e,t.f),segmentDistance(x,z,t.e,t.f,t.a,t.b));
 }
 return d;
}
export function surfaceHeight(zone,kind,x,z){
 const gap=Math.min(eastGap(x,z),Math.hypot(Math.max(-37-x,x-37,0),Math.max(-27-z,z-94,0)));
 const base=zone==='city'?ROAD:zone==='junction'?ROAD-(ROAD-.011)*ease(gap/2):.011;
 if(kind==='road')return base;
 if(kind==='walk'||kind==='corner')return WALK;
 if(kind==='curb'){
  const lo=base;
  return lo+(WALK-lo)*ease(roadGap(zone,x,z)/.16);
 }
 if(kind==='ochre'){
  if(zone!=='city')return WALK; // neutral corner returns are part of the sidewalk
  return .043+(WALK-.043)*ease((1.17-roadGap(zone,x,z))/.41);
 }
 if(zone==='city')return .043;
 return kind==='garden'?.012:kind==='yard'?.024:.036;
}
// Precomputed per-vertex lifts, then constant-size spatial lookups. No
// collision wall or forced vehicle jump; the kerb itself gives a short ramp.
const sidewalkFor=Object.fromEntries([['city',cityStreets],['west',westernStreets],['district',districtStreets],['junction',eastJunction]].map(([zone,data])=>{
 const cells=indexed(data,['walk','curb','ochre','corner']);
 // lazily cache heights on each triangle only when it is queried
 return [zone,cells]
}));
const cityGardens=indexed(cityStreets,['garden','grass']);
export function cityGrassBase(x,z,base){return cityGardens.cell(x,z).some(t=>bary(t,x,z))?.044:base}
const grassObstacles=[cityStreets,eastJunction].map(data=>indexed(data,['road','walk','curb','corner','ochre','yard']));
export function meadowOnCityPavement(x,z){
 for(const cells of grassObstacles){
  for(const [u,v] of [[0,0],[.22,0],[-.22,0],[0,.22],[0,-.22]])for(const t of cells.cell(x+u,z+v))if(bary(t,x+u,z+v))return true;
 }
 return false;
}
function rawLift(area,x,z){
 const zones=area==='village'?['city','junction']:area==='valleyTrail'?['west','district','junction']:[];
 let lift=0;
 for(const zone of zones){
  for(const t of sidewalkFor[zone].cell(x,z)){
   const w=bary(t,x,z);if(!w)continue;
   if(!t.h)t.h=[surfaceHeight(zone,t.kind,t.a,t.b),surfaceHeight(zone,t.kind,t.c,t.d),surfaceHeight(zone,t.kind,t.e,t.f)];
   const y=w[0]*t.h[0]+w[1]*t.h[1]+w[2]*t.h[2];
   lift=Math.max(lift,y-surfaceHeight(zone,'road',x,z));
  }
 }
 return lift;
}
export function walkSurfaceLift(area,x,z){
 // A short ground-sampling bevel at the outer curb avoids abruptly
 // changing the vehicle's/horse's support plane as an axle crosses it.
 const base=rawLift(area,x,z);
 if(area!=='village'&&area!=='valleyTrail')return base;
 if(!base)return 0;
 return .50*base+.125*(rawLift(area,x-.24,z)+rawLift(area,x+.24,z)+rawLift(area,x,z-.24)+rawLift(area,x,z+.24));
}
// Exposed mesh edges only. The vertical stone face stays inside the existing
// footprint, so it never grows into a road, fence, garden or building.
export function curbFaces(zone,kind,points,heightAt){
 if(!['walk','curb','ochre','corner'].includes(kind))return [];
 const edges=new Map(),key=(x,z)=>Math.round(x*10000)+','+Math.round(z*10000);
 for(let i=0;i<points.length;i+=12)for(const [j,k] of [[0,4],[4,8],[8,0]]){
  const a=[points[i+j],points[i+j+1]],b=[points[i+k],points[i+k+1]],u=key(...a),v=key(...b);if(u===v)continue;
  const id=u<v?u+'|'+v:v+'|'+u;
  if(edges.has(id))edges.delete(id);else edges.set(id,[a,b]);
 }
 const p=[];
 for(const [a,b] of edges.values()){
  const h=heightAt(...a),j=heightAt(...b),u=surfaceHeight(zone,kind,...a),v=surfaceHeight(zone,kind,...b);
  if(Math.max(u,v)<.051)continue;
  const lo=h-u+.012,hi=j-v+.012;
  p.push(a[0],h,a[1],b[0],j,b[1],b[0],hi,b[1],a[0],h,a[1],b[0],hi,b[1],a[0],lo,a[1]);
 }
 return p;
}
