import {frontage} from './lot-fronts.js';
import * as T from './three.module.js';
import {createKit} from './region-kit.js?v=0.61.0';
import {artisanMaterial,treeCrown} from './art-direction.js?v=0.61.0';
import {leafNormalMap} from './rural-village.js?v=0.61.0';
import {VILLAGE_BOUNDS,VILLAGE_MOUNTAIN,VILLAGE_RAMP,VILLAGE_STAIRS as S,VILLAGE_BRIDGE as B,streamPoints,villageLandHeight,villageWalkHeight,villageWaterHeight} from './village-layout.js?v=0.50';
const random=n=>{const v=Math.sin(n*127.1+45.9)*43758.5453;return v-Math.floor(v)};
function own(color,options={}){const m=new T.MeshStandardMaterial({color,roughness:.92,...options});m.userData.regionOwned=true;return m}
function normalTexture(color,flower=false){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.clearRect(0,0,256,256);for(let i=0;i<(flower?7:18);i++){const x=18+random(i+83)*220,h=flower?85+random(i+7)*100:90+random(i+1)*130;q.strokeStyle=i%2?'#769653':'#a1b576';q.lineWidth=flower?3:3+random(i)*3;q.beginPath();q.moveTo(x,250);q.quadraticCurveTo(x-15,180,x+(random(i+9)-.5)*45,250-h);q.stroke();if(flower){const xx=x+(random(i+9)-.5)*45,yy=250-h;for(let j=0;j<5;j++){const a=j*Math.PI*2/5;q.fillStyle=color;q.beginPath();q.ellipse(xx+Math.sin(a)*11,yy+Math.cos(a)*11,10,7,a,0,Math.PI*2);q.fill()}q.fillStyle='#e5c67a';q.beginPath();q.arc(xx,yy,5,0,Math.PI*2);q.fill();q.fillStyle='#7c995e';for(const side of[-1,1]){q.beginPath();q.ellipse(x+side*10,yy+37,15,5,side*.5,0,Math.PI*2);q.fill()}}}const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map}
function gardenBeds(k){
 const beds=[];
 for(const x of [-13.5,15])for(const z of [26.45,29.15]){
  beds.push({x,z});
  k.box(k.fixed,'#775337',x,-1.10,z,5.1,.2,1.8,'earth');
  for(const side of [-1,1]){
   k.box(k.fixed,'#c6b692',x,-1.06,z+side*.91,5.28,.28,.15,'stone');
   k.box(k.fixed,'#d6c4a0',x+side*2.56,-1.06,z,.16,.28,1.72,'stone');
  }
  // Flores vistas também por cima, entre as folhas animadas.
  for(let i=0;i<14;i++){
   const u=x-2.14+.71*(i%7),v=z+(i<7?-.38:.38)+.11*Math.sin(i*4+x);
   k.ball(k.fixed,i%2?'#779747':'#557745',u,-.88,v,.4,.24,.35,'moss');
   for(let j=0;j<3;j++)k.ball(k.fixed,['#ffbd47','#df5860','#f9e8b3','#af79c9'][(i+j)%4],u+.21*Math.cos(j*2),-.656+.05*Math.sin(i+j),v+.19*Math.sin(j*2),.103,.083,.11);
  }
  k.solid(x,z,5.27,1.97);
 }
 return beds;
}
function gardenPlants(k,beds){
 const coarse=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches,count=coarse?54:90,points=[];
 for(const [bi,b]of beds.entries())for(let i=0;i<count;i++){
  const x=(random(i+bi*53)-.5)*4.85,z=(random(i+bi*61+201)-.5)*1.54;
  points.push({x:b.x+x,z:b.z+z,size:.70+random(i+bi*30)*.36,phase:i+bi*31})}
 const geometry=new T.PlaneGeometry(.7,.75),matrix=new T.Matrix4(),q=new T.Quaternion(),color=new T.Color(),groups=[];for(let kind=0;kind<4;kind++){const map=normalTexture(['#c5a4be','#e6d59c','#e6dfcd'][kind%3],kind>0),m=own('#ffffff',{map,alphaTest:.4,side:T.DoubleSide,normalMap:leafNormalMap(map),normalScale:new T.Vector2(.14,.14)});m.userData.seasonSurface=kind?'exclude':'grass';const mesh=new T.InstancedMesh(geometry,m,points.length*2);mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=false;k.dynamic.add(mesh);groups.push(mesh)}
 k.animate((dt,time)=>{groups.forEach((mesh,kind)=>{let n=0;points.forEach((p,i)=>{if(kind&&i%3!==kind-1)return;for(let side=0;side<2;side++){const bend=Math.sin(time*1.3+p.phase)*.035;q.setFromEuler(new T.Euler(bend,p.phase*2.4+side*Math.PI/2,0));matrix.compose(new T.Vector3(p.x,-.99+p.size*.35,p.z),q,new T.Vector3(p.size,kind?p.size:p.size*.8,p.size));mesh.setMatrixAt(n++,matrix)}});mesh.count=n;mesh.instanceMatrix.needsUpdate=true})});
}
function stream(k){const vertices=[],uv=[],indices=[],samples=[];for(let i=1;i<streamPoints.length;i++){const a=streamPoints[i-1],b=streamPoints[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.4);for(let j=0;j<n;j++){const t=j/n;samples.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}samples.push(streamPoints.at(-1));samples.forEach((p,i)=>{const before=samples[Math.max(0,i-1)],after=samples[Math.min(samples.length-1,i+1)],dx=after[0]-before[0],dz=after[1]-before[1],len=Math.hypot(dx,dz)||1,half=p[1]<29?1.0:1.18;vertices.push(p[0]-dz/len*half,villageWaterHeight(p[1]),p[1]+dx/len*half,p[0]+dz/len*half,villageWaterHeight(p[1]),p[1]-dx/len*half);uv.push(0,i*.08,1,i*.08);if(i<samples.length-1){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2)}if(i%2===0)k.roundSolid(p[0],p[1],half+.04,{kind:'village-water',passages:[{x:-33,z:16.18,w:6.7,d:6.7},{x:0,z:B.waterZ,w:B.width-.16,d:7.2},{x:-33,z:VILLAGE_MOUNTAIN.z,w:6.7,d:8.1}]})});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#6eb6b3';ctx.fillRect(0,0,128,128);for(let i=0;i<32;i++){ctx.strokeStyle=i%3?'#c5e2d64b':'#3c8f9d5c';ctx.lineWidth=1+random(i)*2;ctx.beginPath();for(let x=0;x<=128;x+=8){const y=i*4+Math.sin(x*.06+i)*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;const mat=own('#80c0bd',{map,roughness:.24,metalness:.08,side:T.DoubleSide});mat.userData.seasonSurface='water';const water=new T.Mesh(g,mat);water.receiveShadow=true;k.dynamic.add(water);k.animate((dt)=>{map.offset.y+=dt*.025});for(let i=0;i<samples.length;i+=7){const [x,z]=samples[i];if(Math.abs(x)<B.width/2+.8&&z>29||x<-30&&(Math.abs(z-VILLAGE_MOUNTAIN.z)<5.5||Math.abs(z-16.18)<4.4))continue;for(const side of[-1,1]){const r=k.rock(x+side*(z<29?1.35:1.65),z,.36+(i%3)*.07);r.position.y=villageLandHeight(x,z)+.10}}}
function stairs(k){
 const end=S.start+S.tread*S.count,half=S.width/2,edge=VILLAGE_RAMP.width/2;
 for(let i=0;i<S.count;i++){
  const z=S.start+(i+.5)*S.tread,top=villageWalkHeight(S.x,z);
  k.box(k.fixed,i%2?'#a9aba5':'#c2c1b6',S.x,top-.085,z,S.width,.20,S.tread+.012,'stone');
  for(const side of [-1,1]){
   const x=S.x+side*(half+.08);
   if(i%2===0)k.cyl(k.fixed,'#947859',x,top+.5,z,.062,1,'wood');
   k.beam(k.fixed,'#ae9470',[x,top+.95,z-S.tread/2],[x,top+.80,z+S.tread/2],.048,'wood');
  }
 }
 for(const x of [S.x-half-.08,S.x+half+.08,-edge-.08])k.solid(x,(S.start+end)/2,.19,end-S.start);
 for(const z of [S.start,end])k.cyl(k.fixed,'#927959',-edge-.08,villageLandHeight(0,z)+.48,z,.065,.97,'wood');
 k.beam(k.fixed,'#ae9470',[-edge-.08,.91,S.start],[-edge-.08,-.29,end],.048,'wood');
 const [left,right]=VILLAGE_BOUNDS;
 for(const [a,b] of [[left,-34.9],[-30.6,-edge-.1],[S.x+half+.1,right]]){
  const x=(a+b)/2,z=24.62,w=b-a;
  k.box(k.fixed,'#9b9d93',x,-.58,z,w,1.2,.36,'stone');
  k.box(k.fixed,'#b7b4a6',x,.03,z,w,.18,.48,'stone');
  k.solid(x,z,w,.45,{kind:'retaining-wall'});
 }
 k.sign(11.7,25.6,'Jardins da Vila Santa Cruz');
}
function bridge(k){const h=z=>villageWalkHeight(0,z),p=[],uv=[],idx=[];for(let i=0;i<=30;i++){const z=B.start+(B.end-B.start)*i/30;p.push(-B.width/2,h(z),z,B.width/2,h(z),z);uv.push(0,i*.25,3,i*.25);if(i<30){const n=i*2;idx.push(n,n+2,n+1,n+1,n+2,n+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();k.mesh(k.fixed,g,'#b8b9aa',0,0,0,1,1,1,'stone');for(const side of[-1,1]){const x=side*(B.width/2+.12);for(let i=0;i<=8;i++){const z=B.start+(B.end-B.start)*i/8;k.cyl(k.fixed,'#9a815f',x,h(z)+.50,z,.07,1.0,'wood');if(i<8){const zz=z+(B.end-B.start)/8;for(const lift of[.5,.96])k.beam(k.fixed,'#baa17a',[x,h(z)+lift,z],[x,h(zz)+lift,zz],.045,'wood')}}k.solid(x,(B.start+B.end)/2,.13,B.end-B.start+.1);
 const shape=new T.Shape();shape.moveTo(B.start,h(B.start));for(let i=1;i<=30;i++){const z=B.start+(B.end-B.start)*i/30;shape.lineTo(z,h(z))}for(let i=30;i>=0;i--){const z=B.start+(B.end-B.start)*i/30;shape.lineTo(z,-1.85+.82*Math.sin(Math.PI*i/30))}shape.closePath();const face=new T.ShapeGeometry(shape);const a=face.attributes.position;for(let i=0;i<a.count;i++)a.setXYZ(i,x,a.getY(i),a.getX(i));face.computeVertexNormals();const mat=artisanMaterial('#a4a695','stone').clone();mat.side=T.DoubleSide;mat.userData.regionOwned=true;mat.map=mat.map?.clone();mat.bumpMap=mat.map;k.mesh(k.fixed,face,mat);}

 for(const z of [-12.78,16.18]){
  for(let j=0;j<16;j++)k.box(k.fixed,j%3?'#be905f':'#a77a50',-34.875+j*.25,-.018,z,.247,.11,6.81,'bridgeOak');
 }
 // Guarda sobre as longarinas. As duas cabeceiras continuam abertas.
 for(const z of [12.82,19.54]){
  k.solid(-33,z,3.5,.13);
  k.box(k.fixed,'#62432d',-33,-.055,z,4,.19,.16,'wood');
  for(const x of [-34.84,-33,-31.16])k.box(k.fixed,'#7f5033',x,.4,z,.13,.94,.13,'wood');
  for(const h of [.36,.83])k.box(k.fixed,'#ab7445',-33,h,z,3.8,.105,.105,'bridgeOak')
 }
 // Timber rails frame the street crossing at the mountain end of the stream.
 for(const z of [VILLAGE_MOUNTAIN.z-4.1,VILLAGE_MOUNTAIN.z+4.1]){
  for(const x of [-34.4,-31.6])k.cyl(k.fixed,'#927a58',x,.53,z,.065,1,'wood');
  k.beam(k.fixed,'#b6a07a',[-34.4,.95,z],[-31.6,.95,z],.045,'wood');
  k.solid(-33,z,2.95,.12);
 }
}
function fruitTree(k,x,z,s=1,orange=false){const y=villageLandHeight(x,z),g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);k.fixed.add(g);k.cyl(g,'#927351',0,1,0,.14,2,'bark');const crown=treeCrown(x*17+z*9);crown.position.y=2.5;crown.scale.setScalar(1.4);g.add(crown);for(let i=0;i<8;i++){const a=i*2.4;k.ball(g,orange?'#d2a15e':'#b66f67',Math.sin(a)*.72,2.35+(i%3)*.18,Math.cos(a)*.72,.105,.11,.10)}k.roundSolid(x,z,.24*s);k.treePositions.push({x,z,scale:s,evergreen:false})}
function houses(k){const homes=[[-15.0,40,'helena','Helena','#a3b38d'],[-9.1,40,'aurora','Aurora','#c0ad94'],[9.1,40,'cecilia','Dona Cecília','#b8a2b2'],[15.0,40,'ravi','Ravi','#91aaa5']];for(const [x,z,id,name,color]of homes){const h=k.house(x,z,4.25,3.4,color,'#7f8b80');h.position.y=-1.2;frontage(k,x,z,-.5,-1.2);k.portal({x:x-.5,z:z+2.20,to:'residentHome',label:'Casa de '+name,autoRadius:.65,data:{homeId:id,returnArea:'village',returnSpawn:[x-.5,z+3.25]}});for(const side of[-1,1]){const p=k.plant(x+side*2.28,z+1.6,.7,side>0?'#b89ab0':'#d5c589');p.position.y=-1.18}k.sign(x+1.9,42.1,'Casa de '+name)}for(const [x,z]of[[-15,36.6],[-9,36.7],[9,36.7],[15,36.6],[-18,43],[18,43]])fruitTree(k,x,z,.74,x>0)}
export function addVillageExpansion(region,state){if(region.id!=='village')return;const k=createKit();stairs(k);const beds=gardenBeds(k);gardenPlants(k,beds);stream(k);bridge(k);houses(k);for(const x of[-20,20])for(const z of[27,29]){const p=k.plant(x,z,.9,'#8c9e71');p.position.y=-1.18}const extra=k.finish({id:'village-gardens',indoors:true,bounds:VILLAGE_BOUNDS});for(const o of [...extra.fixed.children]){if(o.name==='small-property-sign'){const h=villageLandHeight(o.position.x,o.position.z);o.position.y=h;if(o.userData.signPoint?.sign)o.userData.signPoint.sign.y+=h}region.fixed.add(o);}region.dynamic.add(extra.dynamic);region.colliders.push(...extra.colliders);region.portals.push(...extra.portals);region.interactions.push(...extra.interactions);region.signs.push(...extra.signs);region.treePositions.push(...extra.treePositions);const previous=region.update.bind(region);region.update=(dt,time)=>{previous(dt,time);extra.update(dt,time)};region.gardenBeds=beds;region.bridgeWidth=B.width;}
