import {pave} from './plan7-town.js';
import {planned,nearest} from './plan7.js';
import {weatherStone} from './ground-weathering.js?v=0.55.0';
import * as T from './three.module.js';
import {addStreetDetails} from './village-street-details.js?v=0.61.2';
import {PLAZA,VILLAGE_BOUNDS,VILLAGE_BEACH,VILLAGE_BRIDGE,villageWalkHeight,distanceToStream} from './village-layout.js?v=0.50';

const SIDEWALK=2.45,GUTTER=.18,VERGE=SIDEWALK+GUTTER;
const plazaNorth=PLAZA.z-PLAZA.depth/2,plazaSouth=PLAZA.z+PLAZA.depth/2;
const inner=PLAZA.width/2+VERGE,outer=inner+6.8;
const upper=plazaNorth-VERGE,lower=plazaSouth+VERGE;
const [west,east,,south]=VILLAGE_BOUNDS;
const streets=[
 // Contorno da capela, acesso da fazenda e travessas do bairro de serviços.
 ...[-12,12].map(x=>({axis:'z',lo:-27,hi:upper-3,a:x-2.1,b:x+2.1})),
 {axis:'x',lo:west,hi:-inner,a:lower,b:lower+6.8},
 {axis:'x',lo:west,hi:21,a:76,b:80},
 {axis:'x',lo:-21,hi:21,a:89,b:92,foot:true},
 ...[-21,21].map(x=>({axis:'z',lo:46,hi:92,a:x-1.94,b:x+1.94})),
 {axis:'x',lo:-21,hi:21,a:44.4,b:47.5,foot:true},
 {axis:'x',lo:-21,hi:east,a:57,b:61},
 {axis:'x',lo:west,hi:-10,a:upper-6.8,b:upper},
 {axis:'x',lo:10,hi:outer+VERGE,a:upper-6.8,b:upper},
 {axis:'x',lo:-outer-VERGE,hi:outer+VERGE,a:lower,b:lower+6.8},
 {axis:'z',lo:upper-6.8,hi:lower+6.8,a:-outer,b:-inner},
 {axis:'z',lo:upper-6.8,hi:lower+6.8,a:inner,b:outer},
 {axis:'x',lo:outer-.1,hi:east,a:VILLAGE_BEACH.z-3.6,b:VILLAGE_BEACH.z+3.6},
 {axis:'z',lo:lower+3.4,hi:44.4,a:-3.8,b:3.8},
 {axis:'z',lo:44.4,hi:south,a:-2.25,b:2.25}
];
const walks=[
 [-4.8,4.8,-26,-8.5],[-10,10,-18.25,-8.5],
 [-20.4,-18.45,-20,-18.25],[1.55,3.35,-20,-18.25],[19.9,21.7,-20,-18.25],
 [-24.7,-21.9,.8,3.2],[21.9,24.8,1.8,4.2],
 [-24.65,-21.9,12.05,14.15],[21.9,24.3,12.6,14.9],
 [-16.6,16.6,42.1,43.55],
 ...[51,68,85].map(z=>[-10.8,10.8,z+2.5,z+4.05])
];
const priority={plaza:0,walk:1,gutter:2,road:4};
const noise=n=>{const f=Math.sin(n*91.173+39.3)*16453.495;return f-Math.floor(f)};
export function pavingTexture(kind){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=kind==='walk'||kind==='plaza'?512:256;
 const ctx=canvas.getContext('2d');
 const mosaic=kind==='walk'||kind==='plaza';
 ctx.fillStyle=mosaic?'#81735c':'#666760';ctx.fillRect(0,0,canvas.width,canvas.height);
 if(kind==='grass'){
  ctx.fillStyle='#719247';ctx.fillRect(0,0,256,256);
  for(let i=0;i<4500;i++){
   ctx.fillStyle=i%2?'#b1c76c55':'#436d3455';
   ctx.fillRect(noise(i)*256,noise(i+24)*256,2,noise(i+143)*6);
  }
 }else if(mosaic){
  // U ao longo da caminhada. Cada faixa atravessa o passeio em V.
  // Quatro ondas por repetição e juntas de cerca de um centímetro.
  const light=['#d8be90','#cfb584','#ccb082','#e0cba2','#c8ab77','#dac59c'];
  const dark=planned?['#91684f','#7d563f','#82624e','#775242','#886249']:['#5a4233','#624836','#4d3a2c','#70533f','#4d372c'];
  const tau=2*Math.PI;
  for(let j=0;j<64;j++)for(let i=-1;i<64;i++){
   const n=j*64+(i+64)%64,x=i*8+(j%2)*4,y=j*8;
   const phase=4*(x+4)/512-.23*Math.sin(tau*2*(y+4)/512);
   const colors=phase-Math.floor(phase)<.5?dark:light;
   const hole=Math.min(Math.hypot(x-93,y-182)*.75,Math.hypot(x-380,y-341),Math.hypot(x-258,y-49)*1.55)<10+noise(n+33)*9;
   ctx.fillStyle=hole?(noise(n)>.5?'#896743':'#78583f'):colors[Math.floor(noise(n)*colors.length)];
   const gap=k=>.29+noise(n*13+k)*.75;
   ctx.beginPath();ctx.moveTo(x+gap(1),y+gap(2));ctx.lineTo(x+8-gap(3),y+gap(4));
   ctx.lineTo(x+8-gap(5),y+8-gap(6));ctx.lineTo(x+gap(7),y+8-gap(8));ctx.closePath();ctx.fill();
   if(noise(n+988)>(hole?.82:.996)){
    ctx.strokeStyle=noise(n+117)>.5?'#697443':'#4d5735';ctx.lineWidth=1.2;
    ctx.beginPath();for(let t=-1;t<=1;t++){ctx.moveTo(x,y+6);ctx.lineTo(x+t*3,y+1+Math.abs(t)*2)}ctx.stroke()
   }
  }
 }else if(kind==='gutter'){
  ctx.fillStyle='#565a56';ctx.fillRect(0,0,256,256);
  ctx.fillStyle='#787c74';ctx.fillRect(12,0,232,256);
  ctx.fillStyle='#909085';ctx.fillRect(21,0,27,256);ctx.fillRect(208,0,27,256);
  ctx.fillStyle='#676b64';ctx.fillRect(51,0,154,256);
 }else{
  const stone=kind==='ochre'?['#c3a680','#cdb68e','#cbad82','#bc9e79','#d9bf94']:kind==='curb'?['#a07b5b','#a78868','#a98c6c']:planned?['#9c9080','#8f8475','#a59683','#968978','#97887a']:['#9a9b95','#8e918e','#a5a7a1','#888d88','#969992'];
  if(planned){ctx.fillStyle=kind==='ochre'?'#ac9272':'#73675d';ctx.fillRect(0,0,256,256)}
  const dx=32,dz=25.6;
  for(let row=0;row<10;row++)for(let col=-1;col<8;col++){
   const n=row*8+(col+8)%8,x=col*dx+(row%2)*dx*.5,y=row*dz;
   ctx.fillStyle=stone[Math.floor(noise(n)*stone.length)];
   ctx.beginPath();ctx.roundRect(x+1,y+1,dx-2,dz-2,planned?2+noise(n+7)*2:5);ctx.fill();
   ctx.save();ctx.clip();
   ctx.fillStyle='#ffffff32';ctx.fillRect(x+4,y+2,dx-8,1.2);
   // Occasional worn stones, rather than noise on every tile.
   if(kind!=='curb'&&noise(n+1901)>.955){ctx.strokeStyle='#44483c88';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+dx*.36,y);ctx.lineTo(x+dx*.48,y+dz*.42);ctx.lineTo(x+dx*.29,y+dz*.68);ctx.lineTo(x+dx*.53,y+dz);ctx.stroke()}
   if(kind!=='curb'&&noise(n+2107)>.975){ctx.fillStyle='#68775177';ctx.beginPath();ctx.ellipse(x+dx*.18,y+dz*.79,dx*.24,dz*.2,-.3,0,Math.PI*2);ctx.fill()}
   if(kind!=='curb'&&noise(n+3011)>.985){ctx.fillStyle='#63675c';ctx.beginPath();ctx.moveTo(x,y+dz);ctx.lineTo(x+dx*.28,y+dz);ctx.lineTo(x,y+dz*.72);ctx.fill()}
   ctx.restore();
   // Keep the painted joints readable. A dark missing sett repeated
   // at every UV period looked like a hole through the road.
   ctx.globalAlpha=kind==='curb'?0:kind==='road'?.40:.29;
   if(kind!=='curb')weatherStone(ctx,x,y,dx,dz,n+600);
   ctx.globalAlpha=1;
  }
 }
 if(planned){
  const size=canvas.width;
  for(let i=0;i<1850;i++){
   ctx.fillStyle=i%2?'#f7d4971c':'#703a2115';
   ctx.fillRect(size*noise(i+111),size*noise(i*7),1+noise(i*2)*11,.7+noise(i*13)*2);
  }
 }
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}
function section(street,x,z){
 const along=street.axis==='z'?z:x,across=street.axis==='z'?x:z;
 if(along<street.lo||along>street.hi)return null;
 const distance=Math.max(street.a-across,across-street.b,0);
 if(street.foot)return Math.abs(across-(street.a+street.b)/2)<1.25?{kind:'walk',street}:null;
 if(distance===0)return {kind:'road',street};
 if(distance<GUTTER)return {kind:'gutter',street};
 if(distance<VERGE)return {kind:'walk',street};
 return null;
}
export function pavingLift(kind){
 return kind==='walk'?.043:kind==='gutter'?.018:kind?.029:0;
}
export function pavement(x,z){
 if(planned){const {s,d}=nearest(x,z);return d<0?{kind:s.foot?'walk':'road'}:d<1.22?{kind:'walk'}:null}

 let best=null;
 for(const street of streets){
  const mark=section(street,x,z);
  if(mark&&(!best||priority[mark.kind]>priority[best.kind]))best=mark;
 }
 if(best)return best;
 if(walks.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))return {kind:'walk'};
 if(Math.abs(x)<PLAZA.width/2&&z>plazaNorth&&z<plazaSouth)return {kind:'plaza'};
 return null;
}
export function onVillagePavement(x,z){return pavement(x,z)!==null||distanceToStream(x,z)<1.20}
function breaks(axis){
 const values=new Set();if(axis==='x')for(let i=-32;i<=32;i+=2)values.add(i);
 for(const street of streets){
  if(street.axis===axis){values.add(street.lo);values.add(street.hi)}
  else for(const offset of [0,GUTTER,VERGE]){
   values.add(street.a-offset);values.add(street.b+offset);
  }
 }
 for(const walk of walks){const i=axis==='x'?0:2;values.add(walk[i]);values.add(walk[i+1])}
 if(axis==='x'){values.add(-35);values.add(-31);values.add(-PLAZA.width/2);values.add(PLAZA.width/2)}
 else for(const z of [plazaNorth,plazaSouth,22.4,26.8,VILLAGE_BRIDGE.start,VILLAGE_BRIDGE.end])values.add(z);
 return [...values].sort((a,b)=>a-b);
}
// Quatro panos em meia-esquadria. A fase é simétrica em torno do
// centro da faixa escura, inclusive nas duas diagonais invertidas.
function squareWaves(buffers){
 const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
 for(let side=0;side<4;side++){
  const corner=(i,r)=>{const [a,b]=corners[i%4];return [a*(PLAZA.width/2+r),PLAZA.z+b*(PLAZA.depth/2+r),a*(2+r/5.6),b*(2+r/5.6)]};
  for(const kind of ['plaza','walk']){
   const b=buffers[kind],base=b.position.length/3;
   const points=kind==='plaza'?[[0,PLAZA.z,0,0],corner(side,0),corner(side+1,0)]:
    [corner(side,0),corner(side,SIDEWALK),corner(side+1,SIDEWALK),corner(side+1,0)];
   for(const [x,z,u,v] of points){
    b.position.push(x,pavingLift(kind),z);
    b.uv.push((side%2?u:v)+.275/8,side%2?v:u)
   }
   b.index.push(base,base+1,base+2);
   if(kind==='walk')b.index.push(base,base+2,base+3)
  }
 }
}
export function addVillageStreets(region){
 if(region.id!=='village')return;
 if(planned)return pave(region,pavingTexture);
 const buffers=Object.fromEntries(Object.keys(priority).map(kind=>[kind,{position:[],uv:[],index:[]}]));
 squareWaves(buffers);
 const xs=breaks('x'),zs=breaks('z');
 for(let j=1;j<zs.length;j++)for(let i=1;i<xs.length;i++){
  const x0=xs[i-1],x1=xs[i],z0=zs[j-1],z1=zs[j],x=(x0+x1)/2,z=(z0+z1)/2;
  if(x1-x0<1e-5||z1-z0<1e-5)continue;
  const mark=pavement(x,z);
  if(!mark)continue;
  if(Math.abs(x)<PLAZA.width/2+SIDEWALK&&Math.abs(z-PLAZA.z)<PLAZA.depth/2+SIDEWALK)continue;
  const {kind,street}=mark,b=buffers[kind],crosswise=street?.axis==='x';
  const strips=Math.max(1,Math.ceil((z1-z0)/.55)),base=b.position.length/3;
  for(let k=0;k<=strips;k++){
   const zz=z0+(z1-z0)*k/strips;
   for(const xx of [x0,x1]){
    const lift=pavingLift(kind);
    b.position.push(xx,villageWalkHeight(xx,zz)+lift,zz);
    if(kind==='gutter'){
     const across=crosswise?zz:xx,along=crosswise?xx:zz;
     const side=(crosswise?z:x)<street.a;
     const width=GUTTER,edge=side?street.a:street.b;
     b.uv.push(Math.abs(across-edge)/width,along/1.2);
    }else if(kind==='plaza'||kind==='walk'){
     if(crosswise||!street)b.uv.push(xx/5.6,zz/5.6);else b.uv.push(zz/5.6,-xx/5.6);
    }else b.uv.push(xx/2.35,zz/2.35);
   }
   if(k<strips){const n=base+k*2;b.index.push(n,n+2,n+1,n+1,n+2,n+3)}
  }
 }
 for(const [kind,b] of Object.entries(buffers)){
  if(!b.position.length)continue;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(b.position,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  geometry.setIndex(b.index);geometry.computeVertexNormals();
  const map=pavingTexture(kind),material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.018,roughness:.91});
  material.userData.regionOwned=true;material.userData.seasonSurface='path';
  const mesh=new T.Mesh(geometry,material);
  mesh.name='village-'+kind;mesh.receiveShadow=true;region.fixed.add(mesh);
 }
 addStreetDetails(region,pavement,pavingLift);
}
