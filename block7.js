import * as T from './three.module.js';
import {surfaces,lots as baseLots} from './block7-data.js';
import {plots} from './districts7.js';
const lots={...baseLots,...plots};
import {pavingTexture} from './village-streets.js?v=0.61.11';
import {blossom,shadow} from './garden-art7.js';

export function streets(k,valleyHeight,data=surfaces){
 for(const [kind,points] of Object.entries(data)){
  const p=[],uv=[],g=new T.BufferGeometry();
  const height={road:.061,walk:.086,curb:.091,garden:.062,yard:.074}[kind]??.086;
  for(let i=0;i<points.length;i+=4){
   p.push(points[i],height+valleyHeight(points[i],points[i+1])-.05,points[i+1]);uv.push(points[i+2],points[i+3]);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const map=pavingTexture(kind==='yard'?'ochre':kind==='garden'?'grass':kind);
  const m=new T.MeshStandardMaterial({map,roughness:1,side:T.DoubleSide});
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.name='bairro-'+kind;k.fixed.add(mesh);
  k.onDispose(()=>{g.dispose();m.dispose();map.dispose()});
 }
}
export function frontage7(k,id,plot=lots[id],variant=Object.keys(lots).indexOf(id)%4){
 const {half,front,site:[x,z]}=plot;
 const n=variant,f=k.fixed,wood=['#f6d8a0','#69988a','#bd7c4a','#efc592'][n];
 function fence(a,b,u,v){
  const len=Math.hypot(b-a,v-u),angle=Math.atan2(a-b,v-u);
  const X=x+(a+b)/2,Z=z+(u+v)/2;
  k.solid(X,Z,.105,len,{angle});
  const wall=n%2;
  for(const h of wall?[.23]:[.23,.5]){
   k.box(f,wall?'#dbad7f':wood,X,h,Z,.11,wall?.41:.1,len).rotation.y=angle;
  }
  if(wall)k.box(f,wood,X,.47,Z,.16,.08,len+.015).rotation.y=angle;
  const count=Math.ceil(len/(wall?2:1.38));
  for(let i=0;i<=count;i++){
   const t=i/count;
   k.box(f,wood,x+a+(b-a)*t,.36,z+u+(v-u)*t,.14,.7,.14);
  }
 }
 const compact=half<2.8,side=half-.12,gate=front-.18;
 fence(-side,side,-2.34,-2.34);
 for(const s of [-1,1]){
  fence(side*s,side*s,-2.34,gate);
  fence(side*s,-.5+s*1.04,gate,gate);
  const u=x+s*(side-(compact?half-2.2:.52));
  for(let j=0;j<4;j++){
   const px=x+s*(compact?(side-.2)*(.63+.12*j):1.81+.33*j),pz=z+gate-.39;
   k.plant(px,pz,.73+.17*Math.cos(j+x),j%2?'#bd6353':'#6f994a');
  }
  for(let j=0;j<6;j++)k.plant(u+.09*Math.sin(j*4),z-1.2+.64*j,.58+.22*Math.cos(j+x),['#df8652','#8d9b48','#fff0b1'][j%3]);
 }
 const a=x+(n%2?-1:1)*(side-(compact?.42:.54)),b=z+(compact?2.19:n===2?1.36:-.94);
 blossom(k,a,b,1.05+.11*Math.sin(x),[0,2,4,1][n]);k.roundSolid(a,b,.17);
 shadow(k,x,z,7.4,6.21,.049);
}
