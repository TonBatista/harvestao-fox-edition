import {grassMotion} from './grass-motion.js';
import {lushGrassGeometry,meadowColor,meadowNoise} from './lush-grass.js';
import {cut} from './costao.js';
import {coastCave} from './grotto.js';
import {spill} from './spill-art.js';
import {edge as easternBank} from './east-spill.js';
const bySpill=(x,z)=>x>=-8&&x<48&&easternBank(x,z)<3;
import {plots} from './districts7.js';
import {districtStreets,eastJunction,inEastJunction} from './street-surface.js';
import {streets} from './block7.js';
const expanded=Object.values(plots).filter(l=>!l.town);
const inBlock=(x,z)=>expanded.some(l=>Math.abs(x-l.site[0])<l.half+.2&&Math.abs(z-l.site[1]-1)<4)||x>=-84.5&&x<=-51&&z>=77&&z<=110;
import {veranda} from './architecture7.js';
import {strand,civicVerges,blossom} from './garden-art7.js';
import {hall,police} from './survey7.js';
import {centralGrid,planned,remaining,insideTown,grade} from './plan7.js';
import {parterres} from './jardim7.js';
import {riverStage,delta,outletDist} from './outlet7.js';
import {civicSquare} from './civic7.js';
import {northDoors,northExit} from './santa7-migration.js';
import {counter} from './plaza-shops.js';
import {pavingTexture} from './village-streets.js?v=0.61.11';
import {switchbacks,hike,decks,stream} from './serra-course.js';
import {ruralDayPhase} from './rural-day-cycle.js?v=0.60.19';
import {buildCanyon,bankPlants} from './river-art.js?v=0.61.11';
import {ramp} from './canyon.js';
import {lakeCabins,piers} from './lake-bank.js?v=0.61.3';
import {terrainHeight} from './valley-terrain.js?v=0.61.3';
import {waterMaterial} from './water-art.js?v=0.61.11';
import {waterRibbon} from './region-nature.js?v=0.61.11';
import * as T from './three.module.js';
import {createKit} from './region-kit.js?v=0.60.22';
import {buildLaneHomes} from './rural-village.js?v=0.61.3';
import {districtDatum,lanePoint,reaches,forkX,brookX,bridges,overBrook,districts,locate,distance,paths,homes,closest,valleyHeight,picoLip,shoreX,shoreZ,ravine} from './v5-layout.js?v=0.61.11';

import {routeCue,sightlineClear} from './fox-route-cues.js';
const routeTints=new Map(['#e7c996','#aeaa91'].map(x=>[x,new T.Color(x)]));
const tau=Math.PI*2;
function noise(n){const v=Math.sin(n*1.213+3.133)*39564.2;return v-Math.floor(v)}
const wood='#a97449',dark='#644431';
const smooth=(x)=>Math.max(0,Math.min(1,x));
function lanes(){
 const all=paths.slice();
 all.push([[87,-1.6],[87,-6],[87,-13],[87,-21]]);
 for(const [x,z,angle] of Object.entries(planned?remaining:homes).filter(([id])=>id!=='lake:mountain'&&id!=='farm:mountain').flatMap(([,v])=>v.filter(Boolean))){
  if(planned&&(inBlock(x,z)||bySpill(x,z)||cut(x,z)?.d<3.6))continue;
  if(angle){
   const step=lanePoint(x,z,angle,3.8);
   const [,u,v]=paths.map(p=>closest(p,...step)).sort((a,b)=>a[0]-b[0])[0];
   const side=u>x?3.95:-3.95;
   const turn=v<z+1.9?[[x+side,step[1]],[x+side,v]]:[];
   all.push([lanePoint(x,z,angle,2),step,...turn,[u,v]]);continue;
  }
  const [,u,v]=paths.map(p=>closest(p,x,z+4)).sort((a,b)=>a[0]-b[0])[0];
  if(v>=z+1.8)all.push([[x,z+2],[x,z+3.8],[u,v]]);
  else {const e=x+(u>x?3.5:-3.5);all.push([[x,z+2],[x,z+3.8],[e,z+3.8],[e,v],[u,v]])}
 }
 return all.flatMap((p,i)=>p.slice(1).map(([X,Z],j)=>{
  const [x,z]=p[j],a=X-x,b=Z-z;
  // The return from the farm shares the terrain tessellation, including
  // the bend. The river bed is cut out independently below.
  const bend=planned&&i===18;
  const avenue=planned&&!(i===11&&z< -99&&x>58)&&[0,1,2,4,5,6,7,11,12,13,14,15,16,19,20,22,23,24,25,26,27,28,31,32,33].includes(i);
  return {x,z,a,b,u:X,v:Z,avenue,bend,approach:bend&&j===0,len:1/(a*a+b*b),width:i>=paths.length?.84:avenue?3.16:[8,9,18].includes(i)?2.78:2.35}
 }))
}
function roadDist(roads,x,z){
 let d=100;
 for(const r of roads){
  const t=smooth(((x-r.x)*r.a+(z-r.z)*r.b)*r.len),a=x-r.x-t*r.a,b=z-r.z-t*r.b;
  if(Math.abs(a)>6||Math.abs(b)>6)continue;
  d=Math.min(d,Math.sqrt(a*a+b*b)-r.width)
 }
 return d
}
function surfaceMap(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const p=c.getContext('2d');p.fillStyle='#faf6e8';p.fillRect(0,0,256,256);
 for(let i=0;i<5100;i++){
  p.fillStyle=i%2?'rgba(105,70,35,.14)':'rgba(255,255,255,.8)';
  const u=noise(i*8)*256,v=noise(i*8+1)*256;
  p.beginPath();p.ellipse(u,v,1+noise(i*8+3)*2,.42+noise(i*8+2),i*.63,0,tau);p.fill()
 }
 for(let i=0;i<110;i++){
  p.fillStyle=i%3?'rgba(105,98,82,.34)':'rgba(230,222,191,.7)';
  p.beginPath();p.ellipse(noise(i+71)*256,noise(i+99)*256,1+noise(i)*2.6,1.1,i,0,tau);p.fill();
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function geometry(p,ix,uv,col){
 const geo=new T.BufferGeometry();
 for(const [name,a,size] of [['position',p,3],['uv',uv,2],['color',col,3]])geo.setAttribute(name,new T.Float32BufferAttribute(a,size));
 geo.setIndex(ix);geo.computeVertexNormals();return geo
}
const tileGrass=lushGrassGeometry(),tileGrassColor=new T.Color();
function tile(k,ox,oz,roads,materials){
 const p=[],uv=[],col=[],idx=[],c=new T.Color(),plant=[],shade=[],tri=[],tex=[];
 const list=roads.filter(r=>Math.min(r.x,r.u)<ox+32&&Math.max(r.x,r.u)>ox-8&&Math.min(r.z,r.v)<oz+32&&Math.max(r.z,r.v)>oz-8);
 const stone=[],pending=[],cuts=[],avenues=list.filter(r=>r.avenue||r.bend).map(r=>r.bend?{...r,width:r.approach?3.12:2.31}:r);
 const dense=ox>=24&&oz<=-96||list.length||ravine(ox+12,oz+12)<20||Math.abs(ox-70)<31&&Math.abs(oz+41)<31||ox>=96||oz>=96;
 const n=dense?48:24,step=24/n;
 const meadow=new T.Color('#88a953'),deep=new T.Color('#507a46'),sand=new T.Color('#f5d892'),trailSoil=new T.Color('#b67b46'),clay=new T.Color('#c9a77d'),cliff=new T.Color('#897464');
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const x=ox+i*step,z=oz+j*step,y=valleyHeight(x,z,true),q=noise(x*42.69+z*17),r=roadDist(list,x,z);
  const l=locate(x,z);
  p.push(x,y-.048,z);uv.push(x/3,z/3);
  const margin=Math.min(shoreX(z)-x,shoreZ(x)-z);
  // Ondulação contínua nas bordas, sem deslocar a rota nem as pontes.
  const fringe=r+.28*Math.sin(x*.74+z*.41)+.18*Math.cos(z*1.23-x*.43)+.12*(q-.5);
  c.copy(meadow).lerp(deep,.36+.21*Math.sin(.51*x+z*.16)+.16*Math.cos(.32*z)).lerp(sand,smooth((8-margin+q)/6)).lerp(clay,smooth(.54-fringe*.82+.22*q));
  if(r<-.2)c.lerp(sand,.16+.09*Math.cos(4*fringe));
  if(Math.abs(fringe)<.86&&q>.71)c.lerp(cliff,.22);

 // Use the authored surface channels so the routes stay legible without UI.
 const cue=routeCue(x,z);
 if(cue)c.lerp(routeTints.get(cue.color),cue.weight);

  const bank=Math.min(ravine(x,z),stream(x,z).d*2.25);
  if(bank<7){
   const vein=Math.sin(y*5.8+Math.sin(x*.58+z*.41)*.52);
   cliff.set(vein>.51?'#c9926d':vein<-.56?'#876351':'#aa8267');
   if(bank<2.8)cliff.set('#cbb484');
   c.lerp(cliff,smooth((7-bank)*1.22));
  }
  if(ramp(x,z))c.lerp(sand,.84);
  if(planned&&r<.45&&bank>5){
   const muted=.213*c.r+.715*c.g+.072*c.b,t=.14*smooth(.45-r);
   c.r+=(muted-c.r)*t;c.g+=(muted-c.g)*t;c.b+=(muted-c.b)*t;
  }
  const foot=Math.min(hike(x,z).d,planned?cut(x,z)?.d??100:100);
  c.lerp(trailSoil,smooth((1.18+.19*q-foot)/.6));
  c.multiplyScalar(.854+q*.22);
  col.push(c.r,c.g,c.b);
  if(avenues.length){
   let boundary=roadDist(avenues,x,z)+.55+.06*(q-.5);
   if(planned){
    // Return to the existing 3.44 m street width over the last four
    // metres of the civic approaches instead of ending in a square lip.
    if(z<=-27&&z>=-31&&Math.min(Math.abs(x-centralGrid.west),Math.abs(x-centralGrid.east))<3.5){
     const t=smooth((z+31)/4);
     boundary+=(.89-.06*(q-.5))*t*t*(3-2*t);
    }
    // Fill the thin strip between the river road and the town curb,
    // but never paint the stream bed or the underside of the bridge.
    if(x<=-37&&x>=-41&&z>=-12.75&&z<=36)
     boundary=Math.min(boundary,Math.max(-39.6-x,-12.75-z,z-36));
    if(Math.abs(z-36)<4)boundary=Math.max(boundary,3.04-Math.abs(x-brookX(36)));
   }
   cuts.push(Math.max(boundary,4.1-bank,3.3-outletDist(x,z),planned&&inEastJunction(x,z)?.06:-100));
  }
  if(i&&j&&locate(x-step/2,z-step/2)==='valleyTrail'){
   const b=j*(n+1)+i;
   if(!avenues.length)idx.push(b-n-2,b-1,b,b-n-2,b,b-n-1);
   else{split(b-n-2,b-1,b);split(b-n-2,b,b-n-1)}
  }
  if(planned&&(inBlock(x,z)||bySpill(x,z)||cut(x,z)?.d<3.6))continue;
  if(outletDist(x,z)<3.3||foot<1.28||bank<4||l!=='valleyTrail'||r<.43||q<(r<3.3?.10:.70)||margin<6||ravine(x,z)<6.5)continue;
  // Thick, layered verges beside the dirt track; trees and remote
  // meadows stay low-cost. Every root samples its own actual terrain.
  const grass=tileGrass,seed=x*887+z*527,blades=r<3.3?5:3;
  for(let t=0;t<(r<3.3&&step<.75?2:1);t++){
   const px=x+(meadowNoise(seed,t+8)-.5)*.36,pz=z+(meadowNoise(seed,t+11)-.5)*.36;
   if(roadDist(list,px,pz)<.39||locate(px,pz)!=='valleyTrail')continue;
   const yy=valleyHeight(px,pz,true)-.058,angle=6.28*meadowNoise(seed,t+23),ca=Math.cos(angle),sa=Math.sin(angle),size=.74+.33*meadowNoise(seed,t+2),m=plant.length/3;
   const pigment=meadowColor(px,pz,seed+t,tileGrassColor);
   for(let v=0;v<blades*5;v++){
    const a=grass.attributes.position.getX(v),b=grass.attributes.position.getZ(v),h=grass.attributes.position.getY(v);
    plant.push(px+(a*ca-b*sa)*size,yy+h*size,pz+(a*sa+b*ca)*size);
    tex.push(grass.attributes.uv.getX(v),grass.attributes.uv.getY(v));
    shade.push(grass.attributes.color.getX(v)*pigment.r,grass.attributes.color.getY(v)*pigment.g,grass.attributes.color.getZ(v)*pigment.b);
   }
   for(let i=0;i<blades*9;i++)tri.push(m+grass.index.array[i]);
   // Cream and honey blossoms in a few natural pockets.
   if(t===0&&r<2.0&&q>.967){
    const n=plant.length/3,hy=yy+.19;
    plant.push(px-.047,hy,pz,px,hy+.03,pz+.054,px+.048,hy,pz,px,hy+.03,pz-.054);
    tex.push(0,0,0,1,1,1,1,0);
    for(let j=0;j<4;j++)shade.push(1,q>.984?.84:.96,q>.984?.23:.73);
    tri.push(n,n+1,n+2,n,n+2,n+3);
   }
  }
 }
 // Subdivide crossing triangles only after the regular terrain grid is
 // complete. Both materials meet on the exact same interpolated edge.
 function split(a,b,c){
  const d=cuts[a],e=cuts[b],f=cuts[c];
  if(Math.max(d,e,f)<0){stone.push(a,b,c);return}
  if(Math.min(d,e,f)>=0){idx.push(a,b,c);return}
  pending.push(a,b,c);
 }
 for(let j=0;j<pending.length;j+=3){
  const t=pending.slice(j,j+3),rock=[],earth=[];
  for(let i=0;i<3;i++){
   const a=t[i],b=t[(i+1)%3];
   (cuts[a]<0?rock:earth).push(a);
   if((cuts[a]<0)===(cuts[b]<0))continue;
   const h=cuts[a]/(cuts[a]-cuts[b]),next=p.length/3;
   for(const [data,stride] of [[p,3],[uv,2],[col,3]])for(let m=0;m<stride;m++)
    data.push((1-h)*data[a*stride+m]+h*data[b*stride+m]);
   rock.push(next);earth.push(next);
  }
  for(const [poly,buffer] of [[rock,stone],[earth,idx]])
   for(let i=2;i<poly.length;i++)buffer.push(poly[0],poly[i-1],poly[i]);
 }
 if(stone.length){
  // Replace the soil triangles, keeping the same height and one surface.
  const vertices=[],coords=[],tones=[],indices=[],index=new Map();
  for(const i of stone){
   if(!index.has(i)){
    index.set(i,vertices.length/3);
    vertices.push(p[3*i],p[3*i+1],p[3*i+2]);
    const x=p[3*i],z=p[3*i+2],v=.92+.05*Math.sin(.72*x+.36*z)+.045*Math.sin(.93*z-.24*x);
    const edge=1-smooth(Math.abs(cuts[i]??0)/.43);
    tones.push(v+.06*edge,v-.035*edge,v-.13*edge);
    const warp=planned?smooth(distance('village',x,z)/3):1;
    coords.push((x+warp*.07*Math.sin(z*1.23))/2.35,(z+warp*.05*Math.cos(x*.9))/2.35);
   }
   indices.push(index.get(i));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));g.setIndex(indices);g.computeVertexNormals();
  g.translate(-ox,0,-oz);
  const mesh=new T.Mesh(g,materials.road);mesh.position.set(ox,0,oz);mesh.receiveShadow=true;k.fixed.add(mesh);
 }
 for(const [v,ix,u,C,mat] of [[p,idx,uv,col,materials.soil],[plant,tri,tex,shade,materials.grass]]){
  if(!ix.length)continue;
  const geo=geometry(v,ix,u,C);
  if(mat===materials.soil){
   // Adjacent tiles use identical tangents even at different tessellation.
   const normal=geo.attributes.normal;
   for(let i=0;i<v.length/3;i++){
    const j=i%(n+1),row=Math.floor(i/(n+1));
    if(j&&j<n&&row&&row<n)continue;
    const X=v[3*i],Z=v[3*i+2],dx=valleyHeight(X-.25,Z,true)-valleyHeight(X+.25,Z,true),dz=valleyHeight(X,Z-.25,true)-valleyHeight(X,Z+.25,true),L=Math.hypot(dx,.5,dz);
    normal.setXYZ(i,dx/L,.5/L,dz/L)
   }
  }
  geo.translate(-ox,0,-oz);
  const obj=new T.Mesh(geo,mat);obj.receiveShadow=true;obj.position.set(ox,0,oz);obj.name='vale-'+ox+'-'+oz;k.fixed.add(obj)
 }
}
function boardwalk(k,from,to,z,base){
 const f=k.fixed,begin=f.children.length;
 for(let i=0;i<Math.ceil((to-from)/.32);i++){
  const xx=from+.16+i*.32;k.box(f,i%4?wood:'#c89560',xx,.006,z+2.22,.302,.121,3.34,'wood');
 }
 for(let i=from;i<to;i+=2){
  if(z<0&&Math.abs(i-(from+to)/2)<1.1)continue;
  k.cyl(f,dark,i,-.16,z+3.82,.09,1.2,'wood');k.cyl(f,'#dcc492',i,.41,z+3.82,.1,.12);
  if(i+2<to&&(z>=0||Math.abs(i+1-(from+to)/2)>1.9))k.beam(f,wood,[i,.31,z+3.82],[i+2,.31,z+3.82],.039,'wood')
 }
 for(const part of f.children.slice(begin)){part.position.y+=base;part.updateMatrix()}
}
function stiltHouse(k,x,z,entry,wall,roof,label){
 const f=k.fixed,base=z<0?.102:0;
 boardwalk(k,Math.min(entry,x-3.25),Math.max(entry,x+3.25),z,base);
 const begin=f.children.length;
 k.box(f,dark,x,-.102,z,6.2,.24,4.86,'wood');
 for(const s of [-1,1])for(const v of [-1,1]){
  k.cyl(f,dark,x+s*2.75,-.39,z+v*2.04,.124,1.42,'wood');
  k.beam(f,wood,[x+s*2.75,-.46,z+v*2.04],[x+s*1.47,-.04,z+v*2.04],.085,'wood')
 }
 const cabin=k.house(x,z,4.65,3.6,planned&&z<0?(x<0?'#a7dae4':'#f79372'):wall,planned&&z<0?(x<0?'#526d91':'#9e4830'):roof,null,!planned||z>=0);
 if(planned&&z<0){
  veranda(k,cabin,x<0?'caio':'tome');
  strand(k,x,z,[[-3.52,-.04,2.5,.53],[3.51,-.06,2.68,.61],[-3.76,.01,1.78,.52]]);
 }
 for(const part of f.children.slice(begin)){part.position.y+=base;part.updateMatrix()}
 k.interact({x:x+2.1,z:z+2.39,type:'info',radius:1.32,label,data:{name:label,text:'O som da água chega até a varanda.'}});
}
export function addPier(k){
 for(const {x,z,wall,roof,label} of lakeCabins){
  const homeId=x<0?'caio':'tome',house=northDoors[homeId];
  stiltHouse(k,x,z,x,wall,roof,label);
  k.portal({x,z:z+2.52,to:'residentHome',label:'Casa de '+house.name,radius:1.12,autoRadius:.55,data:{homeId,returnArea:'lake',returnSpawn:northExit(house)}});
 }
 for(const {x,z,w,d,h} of piers){
  const n=Math.ceil(d/.29),step=d/n;
  for(let i=0;i<n;i++)k.box(k.fixed,i%3?wood:'#ca995d',x,h-.065,z-d/2+(i+.5)*step,w,.13,step-.012,'wood');
  for(const side of [-1,1])for(const t of [-.42,0,.44]){
   const u=x+side*(w/2-.05),v=z+d*t;
   if(x===-6&&side>0&&t<0)continue;
   k.cyl(k.fixed,dark,u,.03,v,.085,.8,'wood');
   k.cyl(k.fixed,'#dcc492',u,.45,v,.094,.07,'wood');
   k.roundSolid(u,v,.09);
  }
 }
 for(const [x,z] of [[-11.48,-8.3],[-3.03,-10.1],[10.95,-8.28]]){
  const hull=new T.Group();hull.position.set(x,.1,z);hull.rotation.y=.28; k.fixed.add(hull);
  k.ball(hull,'#315769',0,.04,0,1.46,.29,.58,'wood');k.ball(hull,'#dda363',0,.17,0,1.38,.24,.53,'wood');
  for(const u of [-.65,0,.65])k.box(hull,'#916446',u,.41,0,.24,.075,.87,'wood');
  k.beam(hull,wood,[-1,.52,-.5],[1,.48,.48],.041);
 }

}
function coast(k){
 const F=k.fixed;
 // Shape the ocean along the coastline instead of covering low fields with a plane.
 const sea=waterMaterial(k,0x35adbd,'coast'),shoal=sea,deep=sea;
 for(const [start,end] of (planned?[[-160,9],[23,75],[105,166]]:[[-160,9],[39,166]])){
  waterRibbon(F,z=>shoreX(z)-.4,start,end,1.48,0,.018,1,shoal);
  waterRibbon(F,z=>shoreX(z)+1,start,end,4.64,0,.022,1,sea);
  waterRibbon(F,z=>shoreX(z)+5.5,start,end,84,0,.023,1,deep);

 }
 for(const [off,w,m,y] of [[-.28,1.42,shoal,.017],[1,4.76,sea,.021],[5.5,57,deep,.022]]){
  const p=[],ix=[],uv=[],colors=[];
  for(let i=0;i<=264;i++){
   const x=-144+i,z=shoreZ(x)+off,j=2*i;
   p.push(x,y+delta(x),z,x,y+delta(x),z+w);uv.push(i,0,i,1);colors.push(1,1,1,1,1,1);
   if(i<264)ix.push(j,j+1,j+2,j+2,j+1,j+3)
  }
  F.add(new T.Mesh(geometry(p,ix,uv,colors),m))
 }
 stiltHouse(k,115,46,104,'#f3cd93','#b46344','Varanda da Ilha');
 k.solid(111,49.93,14.1,.18);k.solid(110,46.51,9.4,.18);

}

function routeWayfinding(k,roads){
 const clear=(x,z)=>stream(x,z).d>2.45&&roadDist(roads,x,z)>.42&&!k.colliders.some(o=>Math.abs(x-o.x)<(o.w??2*(o.r??.45))*.5+.72&&Math.abs(z-o.z)<(o.d??2*(o.r??.45))*.5+.72);
 // Open the inside bend, with taller trees on the far bank and low plants in the foreground.
 for(const [x,z,s] of [[56.9,-45.2,1.17],[60.9,-44.4,.88],[76.6,-44.7,1.08],[83.5,-47.3,1.29],[50.1,-38.4,.83]]){
  if(!clear(x,z)||ravine(x,z)<7.15)continue;
  const o=k.tree(x,z,s);o.position.y=valleyHeight(x,z);o.updateMatrix();
 }
 for(const [x,z,s] of [[59.9,-37.8,.55],[60.9,-37.7,.4],[83.2,-37.1,.49],[84.4,-37.6,.45],[93.9,47.7,.5],[95.6,45.1,.39]]){
  if(!clear(x,z))continue;
  const o=k.plant(x,z,s,'#a4a45b');o.position.y+=valleyHeight(x,z);o.updateMatrix();
 }
 // Same local wooden signage at each decision point; single shared texture per destination.
 const materials=new Map();
 function plaque(x,z,name,color,angle=name==='MIRANTE'?-.62:.62){
  if(!clear(x,z))return;
  const y=valleyHeight(x,z),f=k.fixed;
  let mat=materials.get(name);
  if(!mat){
   const c=document.createElement('canvas');c.width=384;c.height=112;
   const p=c.getContext('2d');
   p.fillStyle=color;p.fillRect(0,0,384,112);
   p.strokeStyle='#e7d4af';p.lineWidth=4;p.strokeRect(8,8,368,96);
   p.fillStyle='#fff5db';p.font='bold 54px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(name,167,59,275); p.lineWidth=7; p.lineCap='round'; p.lineJoin='round'; p.strokeStyle='#fff5db'; p.beginPath(); p.save();p.translate(322,56);p.rotate(angle);
   p.moveTo(-23,0);p.lineTo(23,0);p.lineTo(9,-14);p.moveTo(23,0);p.lineTo(9,14);p.stroke();p.restore();
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   mat=new T.MeshStandardMaterial({map:tex,roughness:.93});mat.userData.regionOwned=true;materials.set(name,mat);
  }
  for(const d of [-.4,.4])k.cyl(f,dark,x+d*.86,y+.63,z-d*.5,.055,1.26,'wood');
  k.box(f,dark,x,y+1.35,z,1.68,.52,.13,'wood').rotation.y=.53;
  const face=new T.Mesh(new T.PlaneGeometry(1.57,.45),mat);face.rotation.y=.53;
  face.position.set(x+.037,y+1.35,z+.063);face.receiveShadow=true;f.add(face);
 }
 plaque(84,-10.6,'SÓ A PÉ','#427469',-1.3);
 plaque(-55,12.7,'HARAS','#795638',Math.PI);
 plaque(-50,32.7,'VILA','#5b6944',0);
 plaque(95,-55,'CACHOEIRA','#376966',-2.42);
 plaque(39.5,10.0,'PRAIA','#3c6f70');
 plaque(55.5,7.1,'PRAIA','#3c6f70');
 plaque(48,3,'PICO DA LUA','#556344');
 plaque(100,42,'PÍER','#3c6f70');
}

function summit(k){
 const F=k.fixed;
 for(const [x,z,y] of decks){
  for(let j=-10;j<=10;j++)k.box(F,j%3?wood:'#c69661',x+j*.36,y-.095,z,.354,.19,5.84,'bridgeOak');
  for(const side of [-1,1]){
   const v=z+side*2.82;
   k.box(F,dark,x,y-.23,v,7.7,.33,.2,'wood');
   for(let i=-2;i<=2;i++)k.cyl(F,dark,x+i*1.82,y+.33,v,.079,1.22,'wood');
   k.box(F,wood,x,y+.88,v,7.6,.12,.13,'wood');
   k.solid(x,v,7.5,.15);
  }
 }
 const grove=[];
 for(let i=0;i<340&&grove.length<41;i++){
  const x=117+noise(28*i)*18,z=-109+noise(31*i+7)*28;
  if(hike(x,z).d<1.86||Math.hypot(x-131,z+107)<4||grove.some(([a,b])=>Math.hypot(x-a,z-b)<2.25))continue;
  grove.push([x,z]);
  const tree=k.tree(x,z,.64+.39*noise(i));tree.position.y=valleyHeight(x,z)-.12;tree.updateMatrix();
 }
 for(let i=4;i<switchbacks.length-3;i+=2){
  const [a,b]=switchbacks[i],x=a+.27*Math.cos(i),z=b+(i%4?1:-1)*1.16;
  if(hike(x,z).d<.97)continue;
  k.ball(F,i%3?'#b99e80':'#857968',x,valleyHeight(x,z)-.07,z,.29,.2,.24,'stone');
 }
 const sign=k.sign(115,-83.25,'Trilha a pé');
 sign.position.y=valleyHeight(115,-83.25);sign.updateMatrix();
 k.interact({type:'info',x:115,z:-82,radius:1.5,label:'Trilha do Pico',data:{text:'Deixe o veículo aqui e siga a trilha a pé até o alto.'}});
 for(let j=-5;j<=5;j++)k.box(F,j%3?wood:'#c69661',131,27.53,-107+j*.29,3.5,.19,.28,'wood');
 for(const x of [129.35,132.65])for(const z of [-108.48,-105.52])k.cyl(F,dark,x,27.45,z,.09,2.25,'wood');
 // O último trecho entra pela face oeste. Os três lados e os cantos restantes são contínuos.
 for(const [x,z,w,d] of [[131,-108.48,3.47,.16],[132.65,-107,.16,3.12],[131,-105.52,3.47,.16]]){
  k.solid(x,z,w,d,{kind:'pico-rail'});
  for(const h of [28,28.5])k.box(F,wood,x,h,z,w,.1,d,'wood');
 }
 for(const z of [-108.48,-105.52])k.roundSolid(129.35,z,.1);
 k.interact({type:'info',x:131,z:-107,radius:1.6,label:'Pico da Lua',data:{text:'Daqui dá para seguir o caminho do rio até o mar.'}});
}
function mountain(k){
 const F=k.fixed;
 for(let j=-1;j<39;j++){
  const x=63.525+.35*j;
  k.box(F,j%4?wood:'#bd8b57',x,4.731+.019*noise(j),-41,.333,.182,5.84,'bridgeOak');
 }
 for(const s of [-1,1]){
  const z=-41+2.82*s;
  k.box(F,dark,70,4.53,z,13.8,.295,.204,'wood');
  for(let j=0;j<7;j++){
   const x=63.4+j*2.2;
   k.cyl(F,dark,x,5.08,z,.10,1.41,'wood');
   for(const y of [5.15,5.64])if(j<6){
    k.beam(F,wood,[x,y,z],[x+1.1,y-.17,z],.043,'wood');
    k.beam(F,wood,[x+1.1,y-.17,z],[x+2.2,y,z],.043,'wood')
   }
  }
  k.solid(70,z,13.5,.17)
 }
 buildCanyon(k);summit(k);if(planned)coastCave(k,valleyHeight);
 // Rocky edge marks the no-return contour. No side viewing platform.
 if(planned)for(let i=0;i<=75;i++){
  const z=-144+i*1.5,x=picoLip(z)+.36+noise(i+52)*.53;
  if(cut(x,z)?.d<4.15)continue;
  const size=.49+.49*noise(i+54);
  k.ball(F,i%3?'#98866e':'#806d57',x,valleyHeight(x,z,true)-.14,z,size,.54+size*.26,size*1.29,'stone');
 }
}
function power(k,state,row){
 const F=k.fixed,dusk=new T.MeshStandardMaterial({color:'#fde2a4',emissive:'#ff9738'});dusk.userData.regionOwned=true;
 let prev;
 for(let n=0;n<row.length;n++){
  const [x,z,y=0]=row[n],p=[x,y+4.4,z];
  k.cyl(F,dark,x,y+2.18,z,.082,4.43,'wood');
  k.cyl(F,'#887760',x,y+.085,z,.14,.21,'stone');k.roundSolid(x,z,.14);
  k.box(F,wood,x,y+4.23,z,1.17,.102,.11,'wood');
  for(const s of [-1,1])k.cyl(F,'#687777',x+s*.43,y+4.354,z,.055,.16);
  k.beam(F,dark,[x,y+3.52,z],[x+.48,y+3.86,z],.038,'wood');
  k.cyl(F,dark,x+.47,y+3.81,z,.208,.075);k.ball(F,dusk,x+.47,y+3.697,z,.125,.142,.125);
  const marker=new T.Object3D();marker.position.set(x+.47,y,z);
  marker.userData.nightLamp={height:3.697};k.dynamic.add(marker);
  if(prev)for(const s of [-.43,.43]){
   let a=[prev[0]+s,prev[1],prev[2]];
   for(let j=1;j<=10;j++){
    const t=j*.1,b=[prev[0]*(1-t)+x*t+s,prev[1]*(1-t)+p[1]*t-1.25*t*(1-t),prev[2]*(1-t)+z*t];
    k.beam(F,'#514742',a,b,.014);
    if(s>0&&n%2&&[3,4,7].includes(j)){
     k.ball(F,'#425365',b[0],b[1]+.109,b[2],.106,.121,.165);
     k.ball(F,'#303743',b[0],b[1]+.225,b[2]+.09,.083,.089,.087);
     k.ball(F,'#e2a441',b[0],b[1]+.215,b[2]+.178,.036,.027,.046);
     k.beam(F,'#344050',[b[0],b[1]+.09,b[2]-.12],[b[0],b[1]+.018,b[2]-.33],.033)
    }
    a=b
   }
  }
  prev=p
 }
 k.animate(()=>{dusk.emissiveIntensity=ruralDayPhase(state.minutes).lamps*2.8+.05})
}
export function square(k,state,lift=()=>0){
 for(const x of [-11.61,11.61])power(k,state,[-8,-3,6,11.4].map(z=>[x,z,lift(x,z)]));
 for(const x of [-6.72,6.72]){
  counter(k,x,-3.21);k.solid(x,-2.95,4.48,4.48);
 }
 parterres(k);
}
export function buildCrossroads(state,bake){
 const k=createKit(),F=k.fixed,D=k.dynamic;
 const map=surfaceMap(),materials={soil:new T.MeshStandardMaterial({vertexColors:true,map,roughness:1}),grass:grassMotion(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),{baked:true})};
 for(const m of Object.values(materials))m.userData.seasonSurface='grass';
 if(planned)materials.road=new T.MeshStandardMaterial({map:pavingTexture("road"),vertexColors:true,roughness:.96});
 if(planned){
  spill(k);streets(k,valleyHeight);streets(k,valleyHeight,districtStreets);streets(k,(x,z)=>insideTown(x,z)?grade(z):valleyHeight(x,z),eastJunction,'junction');
  // Outer verges only, outside gates and navigable corners.
  for(const [x,z,s,species] of [[-85.78,86.4,.95,1],[-85.66,92,1.08,2],[-85.6,101,.89,4],[-77.35,110.2,.95,0],[-71.8,110.3,1.2,2],[-66.02,110.4,.95,1],[-69,82.4,.87,4]]){
   blossom(k,x,z,s,species,valleyHeight(x,z));k.roundSolid(x,z,.18*s);
  }
 }
 const roads=lanes();blendEdges(k,roads,map);
 for(let ox=-144;ox<168;ox+=24)for(let oz=-168;oz<144;oz+=24)tile(k,ox,oz,roads,materials);
 for(const [route,lots] of Object.entries(planned?remaining:homes)){
  if(route==='lake:mountain'||route==='farm:mountain')continue;
  const [from,to]=route.split(':'),start=F.children.length,dstart=D.children.length;
  buildLaneHomes(k,state,{from,to,lots});
  for(const arr of [F.children.slice(start),D.children.slice(dstart)])for(const o of arr){
   const {x,z}=o.position;o.position.y+=valleyHeight(x,z);o.updateMatrix()
  }
 }
 coast(k);mountain(k);watercourse(k);if(!planned)farmBend(k);
 civicSquare(k,state);
 if(planned)for(const [x,z] of [hall,police])civicVerges(k,x,z,(a,b)=>roadDist(roads,a,b),valleyHeight);
 // Limite visível na escarpa norte e oeste, sem bloquear o leito do rio.
 const [,,west,,north]=districts.valleyTrail;
 for(const [x,z,dx,dz,n] of [[west,north,3,0,99],[west,north,0,3,92]]){
  let previous=null;
  for(let j=0;j<=n;j++){
   const u=x+j*dx,v=z+j*dz;
   if(ravine(u,v)<8||Math.abs(u-brookX(v))<3||u>shoreX(v)-1||v>shoreZ(u)-1){previous=null;continue}
   const h=valleyHeight(u,v);
   k.box(k.fixed,dark,u,h+.46,v,.16,1.1,.16,'wood');
   if(previous)k.beam(k.fixed,wood,previous,[u,h+.84,v],.068,'wood');
   previous=[u,h+.84,v];
  }
 }
 power(k,state,[[43,10],[53,13],[63,20],[69,30],[73,37],[85,41],[88,49]].map(([x,z])=>[x,z,valleyHeight(x,z,true)-.048]));
 const occupied=[...(planned?[[9,-83],[32,-78],[6,-61]]:[]),[0,-79],[25,-75],[2,-60],[-16,100],[41,-71],[61,-71],...Object.values(planned?remaining:homes).flat().filter(Boolean),[-55,12.7],[-50,32.7],[95,-55]];
 // Reuse the project tree silhouettes; place small thickets off the paths.
 for(let i=0;i<363;i++){
  const r=roads[Math.floor(noise(98+i)*roads.length)],t=noise(i+577);
  const x=r.x+t*r.a+(noise(i*7+43)-.5)*32,z=r.z+t*r.b+(noise(i+803)-.5)*32;
  if(planned&&(inBlock(x,z)||bySpill(x,z)||cut(x,z)?.d<3.6))continue;
  if(outletDist(x,z)<4||hike(x,z).d<5||stream(x,z).d<2.6||sightlineClear(x,z)||routeCue(x,z)?.clear||sectorsNear(x,z)||roadDist(roads,x,z)<2.2||ravine(x,z)<7||x>shoreX(z)-6||z>shoreZ(x)-5||occupied.some(([u,v])=>Math.hypot(u-x,v-z)<4.9))continue;
  if(Math.abs(x-brookX(z))<3||Math.abs(x-87)<4&&z>-23&&z<-7)continue;
  const obj=i%5?k.tree(x,z,.74+.62*noise(i*1.76)):k.rock(x,z,1.25+noise(i));
  obj.position.y+=valleyHeight(x,z);obj.updateMatrix();occupied.push([x,z])
 }
 routeWayfinding(k,roads);
 groves(k,roads,bake);
 const region=k.finish({id:'valleyTrail',label:'Caminhos de Santa Cruz',bounds:districts.valleyTrail.slice(2),spawn:planned?[12,-32]:[50,6.8],viewHeight:15,photoSubjects:[],indoors:false});
 region.root.userData.reliefApplied=true;return region
}
function sectorsNear(x,z){for(const id in districts)if(id!=='valleyTrail'&&distance(id,x,z)<2.5)return true;return false}
// A feathered verge straddles each cut in the authored ground. Four-channel
// colour is kept out of the standard (RGB) static batcher. Heights are sampled
// in the owning tile's coordinate system, including the village terraces.
function blendEdges(k,roads,map){
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,transparent:true,depthWrite:false,roughness:1,side:T.DoubleSide});
 mat.userData.seasonSurface='ground';
 const joins={
  village:[[37,6.8,3.6],[-37,-12.75,3.45],[0,94,3.75],[planned?centralGrid.west:-12,-27,2.2],[planned?centralGrid.east:12,-27,2.2],[-37,16.2,3.4],[37,59,1.85],[-37,36,1.9],[-37,78,2.2],[37,83,1.9]],
  beach:planned?[[96,75,1.85],[59,89,1.85]]:[[98,9,1.62],[59,33,1.45],[107,9,1.4]],
  lake:[[-38.5,-47,1.35],[-47.5,-47,1.35],[-58,-136,1.44],[-108,-118.5,1.5],[-8,-117,1.44]],
  farm:[[-59,36,2.45],[-107,59,1.45],[-73,77,1.45]],
  mountain:[[87,-71,1.55]],haras:planned?[[-75,6,3.1],[-82,-42,2.6]]:[[-74,9,2.75],[-82,-39,1.8]]
 };
 for(const id of Object.keys(joins)){
  const [ox,oz,l,r,t,b]=districts[id],sceneH=districtDatum(id);
  const meadow=new T.Color('#95b55e'),shade=new T.Color('#648f54'),sand=new T.Color('#ecd79f'),dust=new T.Color('#d1b486');
  const c=new T.Color(),p=[],uv=[],col=[],ix=[];
  for(const [X,Z,A,B,dx,dz] of [[l,t,l,b,1,0],[r,t,r,b,-1,0],[l,t,r,t,0,1],[l,b,r,b,0,-1]]){
   const len=Math.hypot(A-X,B-Z),n=Math.ceil(len*2),m=13;
   for(let i=0;i<=n;i++){
    const u=ox+X+(A-X)*i/n,v=oz+Z+(B-Z)*i/n;
    let entrance=null,side=9999;
    for(const door of joins[id]){
     const gap=Math.hypot(door[0]-u,door[1]-v);
     if(gap<side){entrance=door;side=gap}
    }
    const [a,b0,w]=entrance,street=id==='village'&&w>3;
    // x=37 was the town edge before the east blocks were built. An
    // opaque row of loose stones was still generated across the junction.
    const internal=planned&&id==='village'&&dx===-1&&v>=-13&&v<=70;
    const skip=internal||(id==='mountain'&&Math.abs(u-71)<3&&v>-80)||(id==='beach'&&u>109.8);
    for(let j=0;j<m;j++){
     const f=j*.5-3,x=u+dx*f,z=v+dz*f;
     const ground=f>=0?sceneH+terrainHeight(id,x-ox,z-oz):valleyHeight(x,z);
     const h=ground+(id==="lake"?.049:.027)+Math.min(1,Math.max(0,1-f/3))*.015;
     const seed=noise(x*42.69+z*17);
     const edgeWidth=w+(street?1.5:0),factor=smooth((f+3)/4);
     // A faixa de transição da borda não pode tampar a água nem a calçada.
     const cut=id==='village'&&x< -36.9&&((z>=-34&&z<=36&&Math.abs(x-forkX(z))<2.2)
       ||(z>13&&z<39&&closest(paths[18],x,z)[0]<2));
     const aqueduct=id==="lake"&&z>-51&&Math.abs(x+43)<2.45||outletDist(x,z)<2.7;
     // Fade toward the verge only. Keep the interior curb and mosaic clear.
     const urban=planned&&id==='village';
     // No transparent ground strip over a paved access, including non-town
     // district borders; only blend the grass verges outside the route.
     const protectedLane=(urban&&f>=0)||roadDist(roads,x,z)<.36||(planned&&inEastJunction(x,z));
     const alpha=protectedLane||skip||cut||aqueduct?0:smooth((2.88-Math.abs(f)+.57*Math.sin(i*.73)+.57*seed)*.58);
     const verge=side-w+(street?1.18:0)*(1-factor);
     const lane=f<0?roadDist(roads,x,z):verge;
     c.copy(meadow).lerp(shade,.28+.18*Math.cos(z*.31+x*.5));
     if(id==='beach')c.lerp(sand,smooth(.58+f*.19+seed*.12));
     c.lerp(dust,smooth(.43-lane+.23*seed));
     if(street&&side<5.6)c.lerp(new T.Color(side<w?'#99978b':'#d8c898'),smooth(.68+f*.25));
     if(id==='lake'||id==='farm')c.lerp(new T.Color(side<w?'#a8876c':'#6e8743'),smooth(.28+f*.29));
     c.multiplyScalar(.86+seed*.2);
     p.push(x,h,z);uv.push(x/3,z/3);col.push(c.r,c.g,c.b,alpha);
     if(i&&j&&!aqueduct){
      const q=p.length/3-1;
      if(dx===1||dz===-1)ix.push(q-m-1,q-1,q,q-m-1,q,q-m);
      else ix.push(q-m-1,q,q-1,q-m-1,q-m,q)
     }
     if(skip||cut||aqueduct||j!==4||side>edgeWidth+3.6||side<edgeWidth-.1||seed<.68)continue;
     k.plant(x,z,.26+seed*.16,seed>.8?'#edd286':'#e69b76');
     const tuft=k.fixed.children.at(-1);if(tuft?.position){tuft.position.y+=h;tuft.updateMatrix()}
    }
    // Broken rows of setts provide a visible transition to the earth tracks.
    if(!planned&&street&&side<w-.14&&!(id==='village'&&a===-37&&b0===16.2))for(let j=0;j<6;j++){
     const f=j*.403+.2;
     if(noise(i*27+j*2.7)<j*.155)continue;
     const x=u-f*dx,z=v-f*dz;
     const o=k.box(k.fixed,['#aaa492','#999784','#b3a991'][(j+i)%3],x,valleyHeight(x,z)+.037,z,dx?.377:.464,.049,dx?.464:.377,'stone');
     o.rotation.y=(noise(i+j*36)-.5)*.12
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(col,4));geo.setIndex(ix);geo.computeVertexNormals();
  const edge=new T.Mesh(geo,mat);edge.name='Transição · '+id;edge.receiveShadow=true;k.dynamic.add(edge)
 }
}
// The same crowns and trunk proportions used in town. Merge a prototype
// once per silhouette, then instance it in local groves for frustum culling.
function groves(k,roads,bake){
 const tree=createKit();
 const templates=[];
 for(let i=0;i<5;i++){
  const p=tree.tree(13*i,2+7*i,1,i);p.position.set(0,0,0);
  const stem=new T.Group();stem.add(p);
  const batch=bake(stem,Infinity,false);
  for(const child of batch.children)child.geometry.userData.shared=true;
  templates.push(batch.children)
 }
 const clusters=new Map(),matrix=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),up=new T.Vector3(0,1,0);
 for(let i=0;i<5900;i++){
  const x=-230+noise(i*13.47)*388,z=-143+noise(i*12.03+54)*281;
  if(planned&&(inBlock(x,z)||bySpill(x,z)||cut(x,z)?.d<3.6))continue;
  const border=Math.min(...['lake','haras','farm','village','beach','mountain'].map(id=>distance(id,x,z)));
  if(outletDist(x,z)<4||hike(x,z).d<5||stream(x,z).d<2.6||sightlineClear(x,z)||routeCue(x,z)?.clear||border<1.2||x>shoreX(z)-7||z>shoreZ(x)-6||roadDist(roads,x,z)<2.45||ravine(x,z)<8||Math.abs(x-brookX(z))<3||Math.hypot(x-113,z+110)<9)continue;
  if(Math.abs(z+71)<5&&Math.abs(Math.abs(x-51)-10)<5)continue;
  if(border>5&&Math.sin(x*.18+z*.031)+Math.cos(z*.22+x*.046)<.98)continue;
  if(k.colliders.some(c=>Math.abs(c.x-x)<(c.w||1)*.5+1.36&&Math.abs(c.z-z)<(c.d||1)*.5+1.36))continue;
  const size=.78+noise(i+14)*.74,id=Math.floor(x/42)+'/'+Math.floor(z/42),kind=Math.abs(Math.floor(x/42+3*z/42))%5;
  if(!clusters.has(id))clusters.set(id,{template:templates[kind],poses:[]});
  matrix.compose(P.set(x,valleyHeight(x,z)-.065,z),Q.setFromAxisAngle(up,i*2.397),S.set(size,size*(.87+.27*noise(i+37)),size));
  clusters.get(id).poses.push(matrix.clone());k.roundSolid(x,z,.25*size)
 }
 for(const {template,poses} of clusters.values())for(const src of template){
  const trees=new T.InstancedMesh(src.geometry,src.material,poses.length);
  trees.castShadow=true;trees.receiveShadow=true;trees.name='Bosque';
  poses.forEach((m,i)=>trees.setMatrixAt(i,m));trees.computeBoundingSphere();k.fixed.add(trees)
 }
}
// Recorte em grade fina acompanha o solo e não passa sobre o vão do riacho.
function farmBend(k){
 const road=paths[18].slice(1),p=[],uv=[],col=[],ix=[];
 for(let i=0;i<20;i++)for(let j=0;j<96;j++){
  const x=-42+i*.25,z=14+j*.25;
  if(x< -39.5&&z>32||closest(road,x+.125,z+.125)[0]>1.76)continue;
  const n=p.length/3;
  for(const [u,v] of [[x,z],[x,z+.25],[x+.25,z+.25],[x+.25,z]]){
   p.push(u,valleyHeight(u,v)+.043,v);uv.push(u/2.35,v/2.35);col.push(1,1,1)
  }
  ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 const mat=new T.MeshStandardMaterial({map:pavingTexture('road'),roughness:.91});
 mat.userData.regionOwned=true;mat.userData.seasonSurface='path';
 k.fixed.add(new T.Mesh(geometry(p,ix,uv,col),mat))
}
function watercourse(k){
 const F=k.fixed,water=waterMaterial(k,0x57b8b4);

 for(const [a,b] of reaches){
  const p=[],uv=[],c=[],ix=[];
  for(let j=0;j<=(b-a)*2;j++){
   const z=a+j*.5,x=brookX(z),h=riverStage(z);
   for(const side of [-1,1]){
    const u=x+side*(1.54+.46*Math.max(0,1-j/4));
    p.push(u,h,z);uv.push(side,z);c.push(1,1,1);
    if(z<116&&j%13===0&&outletDist(x,z)>4&&!overBrook(z)&&Math.abs(z)>28)bankPlants(k,x+side*2.17,z,j+side);
    if(z<116&&j%3===0&&outletDist(x,z)>4&&!overBrook(z)&&!(z>=-34&&z<=-27&&Math.abs(x+side*(1.54+.46*Math.max(0,1-j/4))-(a===-34?brookX(z):forkX(z)))<1.8)){
     const size=.37+noise(z*3+side)*.36;
     k.ball(F,j%6?'#999576':'#738e54',u,h-.016,z,size*.82,size*.49,size,'stone')
    }
   }
   const i=j*2;if(j)ix.push(i-2,i,i+1,i-2,i+1,i-1)
  }
  F.add(new T.Mesh(geometry(p,ix,uv,c),water))
 }
 for(const z of bridges){
  const x=brookX(z);
  for(let j=-12;j<=12;j++){
   const u=x+j*.273,h=valleyHeight(u,z);
   k.box(F,j%4?wood:'#b98752',u,h-.054,z,.274,.15,5.84,'bridgeOak').rotation.z=Math.atan2(valleyHeight(u+.14,z)-valleyHeight(u-.14,z),.28)
  }
  for(const sign of [-1,1])for(let n=-2;n<=2;n++){
   const u=x+n*1.32,h=valleyHeight(u,z),v=z+2.82*sign;
   if(n===0)k.solid(x,v,5.45,.18);
   k.cyl(F,dark,u,h+.36,v,.095,1.06,'wood');
   if(n<2){k.beam(F,dark,[u,h-.16,v],[u+1.32,valleyHeight(u+1.32,z)-.16,v],.087);k.beam(F,wood,[u,h+.78,v],[u+1.32,valleyHeight(u+1.32,z)+.78,v],.046,'wood')}
  }
 }
}
