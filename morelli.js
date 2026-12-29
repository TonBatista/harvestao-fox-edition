import {surveyActive} from './survey7.js';
import {decks} from './lake-bank.js';
import * as T from './three.module.js';
// Local x,z in metres. North porches and the old lot on the eastern bank
// constrain the outline. The same sampled contour builds the solids.
const rim=[[-19,1,1],[-18,-4,6],[-16,-8,10],[-14,-9,12],[-11,-9.6,14],[-8,-13.4,15],[-5,-13.3,14.6],[-2,-13.8,17],[1,-13.7,16.8],[5,-11.9,14],[8,-10,14.4],[11,-9.2,13],[13,-9.5,10],[15,-10.8,6],[17,-9.6,4],[19,-8,4.8],[22,-9.6,5.6],[26,-13.6,4],[30,-14.1,2],[33,-13,2.8],[36,-13.4,4],[40,-11.9,1],[44,-10,-3],[46,-7,-7]];
// The western plots and the three piers keep their surveyed edges.
// The outlet crosses the district boundary and narrows at world x=7.
const expanded=[[-19,1,1],[-18,-5,6],[-16,-9,10],[-14,-10,11],[-11,-11.6,13.6],[-8,-13.4,16.2],[-5,-13.3,17.9],[-2,-13.8,18.4],[1,-13.7,18],[5,-12.8,18.1],[8,-12.2,16.7],[11,-11.4,14.5],[13,-10.9,10],[15,-11.3,8.2],[17,-11.4,7.9]];
const bay=[[19,-11.6,8.6],[22,-16.1,12.5],[26,-19,16.7],[30,-20.5,17.6],[33,-19.6,18],[37,-20.8,16.9],[40,-19.8,15],[43,-17.7,13],[46,-15,7.6],[48,-12,1],[50,-10,-2]];
const oldBay=[[19,-12,6],[20,-16,-1],[21,-17,-13.9],[22,-18,-14],[25,-20,-15],[30,-20.5,-14.8],[36,-19.6,-14.6],[43,-20,-14.8],[46,-18,-13.5],[48,-14,-5],[50,-10,-2]];
export function shoreline(legacy=false){
 const control=surveyActive?[...expanded,...(legacy?oldBay:bay)]:legacy?[...rim.slice(0,16),[19,-3,-3]]:rim;
 const strips=[];
 for(let i=1;i<control.length;i++){
  const a=control[i-1],b=control[i],n=(b[0]-a[0])*3;
  for(let j=0;j<n;j++){
   const t=j/n,x=a[0]+(b[0]-a[0])*t;
   const edge=k=>a[k]+(b[k]-a[k])*t+.16*Math.sin(x*1.7+k)*Math.sin(t*Math.PI);
   strips.push([x,edge(1),edge(2)]);
  }
 }
 return [...strips,control.at(-1)];
}
const cache=[shoreline(false),shoreline(true)];
export function banks(x,legacy=false){
 const strips=cache[+legacy];
 if(x<strips[0][0]||x>strips.at(-1)[0])return null;
 const u=(x+19)*3,i=Math.min(strips.length-2,Math.floor(u));
 return [1,2].map(k=>strips[i][k]+(strips[i+1][k]-strips[i][k])*(u-i));
}
export function inBasin(x,z,legacy=false,buffer=0){
 const edge=banks(x,legacy);
 return !!edge&&z>=edge[0]-buffer&&z<=edge[1]+buffer;
}
export function basin(k,water,legacy,extensions=[]){
 const samples=cache[+legacy],p=[],idx=[],uv=[],f=k.fixed;
 const passages=[...decks,...extensions].map(p=>({...p,angle:0}));
 for(let i=0;i<samples.length;i++){
  const [x,a,b]=samples[i];
  for(const z of [a,b]){p.push(x,.085,z);uv.push(z-a,b-z)}
  if(!i)continue;
  const j=i*2,prev=samples[i-1],lo=(a+prev[1])/2,hi=(b+prev[2])/2;
  idx.push(j-2,j-1,j,j,j-1,j+1);
  k.colliders.push({x:(prev[0]+x)/2,z:(lo+hi)/2,w:x-prev[0]+.018,d:hi-lo,passages,label:i===1?'lake-water':'morelli'});
  if(surveyActive&&i%2===0&&x<17&&Math.abs(x+6)>2&&Math.abs(x)>1.45&&Math.abs(x-4)>1.65){
   k.ball(f,i%4?'#947e60':'#af9877',x,.048,a,.32,.09+.11*Math.sin(i)**2,.23,'stone');
   if(i%6===0)k.plant(x,a-.25,.53,'#629053');
  }
  for(const side of [1,2]){
   const z=side===1?a:b;
   if((side===1&&x>-18&&x<18)||(side===2&&x>=12&&x<=18)||Math.abs(z+3.3)<2)continue;
   if(side===2&&(Math.abs(x-34)<3.15||Math.abs(x)<3.15))continue;
   if(i%3===0)k.rock(x,z,.32+.28*Math.sin(i*22)**2);
   if(i%4===1)k.plant(x,z+(side===1?-.42:.42),.6,'#829958');
   if(i%19===0&&x>22)k.tree(x,z+(side===1?-2:2),.74);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 f.add(new T.Mesh(g,water));
 for(const side of [1,2]){
  const edge=[];
  for(const [x,a,b] of samples){
   const z=side===1?a:b;
   const span=surveyActive?.63+.23*Math.sin(x*.94)+.12*Math.cos(x*2.8):.62;
   edge.push(x,.038,z,x,.023,z+(side===1?-span:span));
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(edge,3));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:'#c9b78a',side:T.DoubleSide});m.userData.regionOwned=true;f.add(new T.Mesh(geo,m));
 }
}
