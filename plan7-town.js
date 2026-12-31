import {frontage7} from './block7.js';
import {infill} from './districts7.js';
import {veranda} from './architecture7.js';
import * as T from './three.module.js';
import {cityStreets,surfaceHeight,curbFaces} from './street-surface.js';
import {beds} from './plan7-beds.js';
import {blossom,border,seat,yard,shadow} from './garden-art7.js';
import {grade,site,nearest,parcels,homeSites} from './plan7.js';
import {counter} from './plaza-shops.js';
export function pave(region,texture){
 const edges=[];
 for(const [kind,data] of Object.entries(cityStreets)){
  if(!data.length)continue;
  const p=[],uv=[],height=(x,z)=>grade(z)+surfaceHeight('city',kind,x,z);
  for(let i=0;i<data.length;i+=4){
   const x=data[i],z=data[i+1];p.push(x,height(x,z),z);uv.push(data[i+2],data[i+3]);
  }
  if(kind==='walk'||kind==='curb'||kind==='corner')edges.push(...curbFaces('city',kind,data,height));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({map:texture(kind==='corner'?'ochre':kind),side:T.DoubleSide,roughness:.96});
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.name='planta7-'+kind;region.fixed.add(o);
 }
 if(edges.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(edges,3));g.computeVertexNormals();const m=new T.MeshStandardMaterial({color:'#a99a82',roughness:1,side:T.DoubleSide}),o=new T.Mesh(g,m);o.name='meio-fio-cidade';o.receiveShadow=true;region.fixed.add(o)}
}
export function gardens(k){
 for(const [i,plot] of infill.entries()){
  const {site:[x,z],wall,roof,style}=plot;
  const house=k.house(x,z,plot.width,3.6,wall,roof,null,false);
  veranda(k,house,style);frontage7(k,plot.id,plot,i%4);
 }
 for(const name of ['bakery','iceCream']){
  const [x,z]=site(name);counter(k,x,z);k.solid(x,z+.26,4.48,4.48);
 }
 // The beds are clipped against the same paths as the walk mesh.
 for(const [i,{center:[x,z],edge}] of beds.entries()){
  const outline=new T.Shape(edge.map(([u,v])=>new T.Vector2(u,-v)));
  const mesh=new T.Mesh(new T.ShapeGeometry(outline),new T.MeshStandardMaterial({color:'#709340',roughness:1}));
  mesh.userData.absoluteSurface=true;mesh.rotation.x=-Math.PI/2;mesh.position.y=.036;mesh.receiveShadow=true;k.fixed.add(mesh);
  for(let i=0;i<edge.length;i++){
   const [a,b]=edge[i],[u,v]=edge[(i+1)%edge.length];
   k.beam(k.fixed,'#d9b27e',[a,.066,b],[u,.066,v],.072,'stone');
   if(i%2===0)k.plant(a*.85+x*.15,b*.85+z*.15,.61,['#dc5747','#ffc54a','#f1d6d2'][i%3]);
  }
  border(k,x,z,edge,i);
  blossom(k,x,z,[.92,1.15,1.08,.77,.84,.9,1.14,1.28,.95,1][i%10],[2,0,1,4,3,1,4,0,3,2][i%10]);
  k.roundSolid(x,z,.42);
 }
 for(const side of [-1,1]){
  for(const z of [-4,1,6])seat(k,side*1.73,z,side);
  for(const z of [13.46,18.1])seat(k,side*5.79,z,side);
  seat(k,side*2.46,10.18,-1,true);
  seat(k,side*2.46,21.38,1,true);
 }
 for(const [x,z] of [[-7,-4],[9,-6],[-8,10],[7,7]]){
  k.cyl(k.fixed,'#364840',x,1.46,z,.065,2.92,'metal');
  k.cyl(k.fixed,'#39473b',x,.22,z,.16,.44,'metal');
  k.box(k.fixed,'#ffc970',x,2.94,z,.32,.48,.32,'stone');
  k.cyl(k.fixed,'#39473b',x,3.22,z,.3,.13,'metal');
  k.roundSolid(x,z,.16);
 }
 shadow(k,0,15.78,8.8,7.6);
 for(const [key,[x,z]] of Object.entries({...parcels,...homeSites})){
  const wide=key==='chapel'?1.45:1;
  shadow(k,x-.34,z+.55,9.6*wide,7.7*wide,grade(z)+.072);
  if(homeSites[key]||['chapel','bakery','iceCream','agroShop'].includes(key))continue;
  for(const side of [-1,1]){
   const a=x+side*3.8;
   if(nearest(a,z-1).d<1.8||Math.abs(z-33)<4)continue;
   k.box(k.fixed,'#bd9165',a,.26,z-.75,.26,.52,3.15,'stone');
   k.box(k.fixed,'#ddb985',a,.54,z-.75,.33,.09,3.25,'stone');
   k.solid(a,z-.75,.3,3.2);
   yard(k,a,z+1.2,.65,grade(z));
  }
 }
 // Small groves between the blocks. Never occupy a walking or driving lane.
 for(const [u,v] of [[43,46],[63,12],[66,38],[31,67],[-5,68]]){
  for(const [dx,dz,s] of [[-3,0,.86],[1,2,1.04],[3,-2,.72]]){
   const x=u+dx,z=v+dz;
   if(nearest(x,z).d<2.3||Math.abs(z-33.5)<3)continue;
   blossom(k,x,z,s,Math.abs(Math.round(x+z))%5);k.roundSolid(x,z,.28);
   for(let j=0;j<5;j++)k.plant(x+Math.sin(j*2)*.84,z+Math.cos(j*2)*.84,.51,j%2?'#edb64e':'#b16841');
  }
 }
 for(const side of [-1,1]){
  for(const [u,z] of [[11,-10],[12,10],[8,20]]){
   const x=u*side;
   k.cyl(k.fixed,'#66503b',x,1.95,z,.07,3.9,'wood');k.roundSolid(x,z,.09);
   if(side>0)for(let i=-10;i<10;i++){
    const h=j=>3.05+.8*(j/10)**2;
    k.beam(k.fixed,'#86614a',[i*u/10,h(i),z],[(i+1)*u/10,h(i+1),z],.019,'wood');
    k.box(k.fixed,['#dd5542','#eeb355','#467d7b','#f1d9b1'][(i+12)%4],(i+.5)*u/10,h(i+.5)-.16,z,.37,.34,.04,'fabric');
   }
  }
 }
}
