import {lakeBridges} from './lake-bank.js';
import {planned,plant} from './plan7.js';
import {banks} from './morelli.js';
import * as T from './three.module.js';
import {waterMaterial} from './water-art.js?v=0.61.11';
// Keep old deeds (including the southern 24 x 26 lot) outside the spillway.
export function carve(k,ground){
 const f=k.fixed;
 const shape=new T.Shape();
 // A notch open at the region edge avoids even a hairline land sill.
 for(const [i,[x,z]] of [[-51,-45],[13,-45],[13,-1],[17,-1],[17,-45],[51,-45],[51,45],[-51,45]].entries())
  if(!i)shape.moveTo(x,z);else shape.lineTo(x,z);
 shape.closePath();
 const geo=new T.ShapeGeometry(shape),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/102,.5+uv.getY(i)/90);
 geo.rotateX(-Math.PI/2);ground.geometry.dispose();ground.geometry=geo;ground.position.y=-.02;
 const stone='#938f81',foam='#c9eee4';
 // Join each 1/3 m shoreline sample exactly, without overlapping lake faces.
 const throat=new T.PlaneGeometry(4,1,12,1).rotateX(-Math.PI/2);
 const {position,uv:depths}=throat.attributes;
 for(let i=0;i<position.count;i++){
  const x=13+i%13/3;
  position.setXYZ(i,x,.085,i<13?banks(x)[1]:10.85);
  depths.setXY(i,2,2);
 }
 f.add(new T.Mesh(throat,waterMaterial(k,0x4daeb1,"lake")));
 k.solid(15,5.9,4.1,9.7);
 for(const x of [13,17])k.box(f,stone,x,.11,planned?10.32:7.9,.31,.4,planned?1.15:5.9,"stone");
 for(const x of [12.97,17.03]){
  k.box(f,stone,x,-.77,15,.34,1.6,9,'stone');
  for(let i=0;i<15;i++)if(7.6+i*.81<17.65)k.ball(f,i%2?'#968f7e':'#807b6d',x,-.31,7.6+i*.81,.37,.65,.5,'stone');
 }
 if(!planned){
 k.box(f,stone,15,-.58,10.82,4.4,1.37,1,'stone');
 for(const x of [13,14.34,15.66,17]){
  k.box(f,stone,x,-.18,11.1,.32,1.75,1.65,'stone');
  k.box(f,'#c5beab',x,.69,11.1,.4,.13,1.73,'stone');
 }
 }else{
  for(const side of [-1,1])for(let j=0;j<8;j++)
   k.ball(f,j%2?'#977453':'#716356',15+side*(1.98+.14*Math.sin(j)),-.37,10+j*.31,.52,.82,.42,'stone');
 }
 const streamGeo=new T.PlaneGeometry(4,39.8,1,199).rotateX(-Math.PI/2).translate(15,-1.10,31.1);
 const vertices=streamGeo.attributes.position;
 for(let i=0;i<vertices.count;i++)vertices.setY(i,-1.10-.06*(vertices.getZ(i)-11.2)/39.8-(planned?6*Math.max(0,(vertices.getZ(i)-49)/2):0));
 for(let i=0;i<vertices.count;i++)streamGeo.attributes.uv.setXY(i,(vertices.getX(i)-15)/2,vertices.getZ(i));
 f.add(new T.Mesh(streamGeo,waterMaterial(k,0x56aaba)));
 for(const x of [13,17]){
  if(planned)k.box(f,stone,x,-3.67,50,.34,7,2,'stone');
  k.box(f,stone,x,-.87,35.15,.34,1.8,31.7,'stone');
  for(let j=0;j<33;j++){
   const z=19.6+j*.97;
   if(lakeBridges.some(([v,r])=>Math.abs(z-v)<r+.95))continue;
   k.ball(f,j%2?'#897e71':'#ad9e84',x,-.34,z,.47,.63,.68,'stone');
   if(j%2)k.plant(x+(x<15?-.64:.64),z,.76,'#7c9752');
  }
 }
 for(const [z,half] of lakeBridges){
  for(let i=-11;i<=11;i++)k.box(f,i%3?'#986940':'#bd8f5a',15+i*.23,-.037,z,.225,.18,half*2+.04,'wood');
  for(const v of [-half,half]){
   k.box(f,stone,15,-.29,z+v,5.5,.48,.18,'stone');
   for(let i=-2;i<=2;i++)k.cyl(f,'#704a36',15+i*1.25,.31,z+v,.08,.7,'wood');
   k.beam(f,'#76513c',[12.5,.62,z+v],[17.5,.62,z+v],.06,'wood');
   k.solid(15,z+v,5.25,.14);
  }
 }
 if(planned){
  for(const side of [-1,1])for(let j=0;j<18;j++){
   const z=6+j*.72,x=15+side*(2.21+.18*Math.sin(j*3));
   if(z>16.8)continue;
   k.ball(f,j%3?'#90785d':'#bda47d',x,-.07,z,.37,.24+.21*Math.sin(j)**2,.52,'stone');
   if(j%2===0)k.plant(x+.38*side,z,.65,'#789447');
  }
 }
 const fall=waterMaterial(k,0x83ced7,'fall');
 if(planned){
  f.add(new T.Mesh(new T.PlaneGeometry(4,1.22).translate(15,-.50,11.22),fall));
  k.box(f,'#75baba',15,.07,11.035,4,.036,.41);
  for(let j=0;j<17;j++)k.ball(f,foam,13+j*.25,-1.02,11.42+.16*Math.cos(j),.36,.18,.4);
 }else for(const x of [13.67,15,16.33]){
  f.add(new T.Mesh(new T.PlaneGeometry(1.08,1.26).translate(x,-.5,11.35),fall));
  k.box(f,'#7dcecf',x,.124,10.89,1.06,.04,1);
  for(let j=0;j<5;j++)k.ball(f,foam,x-.45+j*.22,-1.02,11.72+.17*Math.sin(j),.32,.2,.49);
 }
 let start=10.1;
 for(const [z,half] of lakeBridges){
  const end=z-half;
  k.solid(15,(start+end)/2,4.14,end-start);
  start=z+half;
 }
 k.solid(15,(start+51)/2,4.14,51-start);
 for(const x of [12.8,17.2])for(let j=0;j<5;j++){
  const z=8.4+j*2;k.cyl(f,'#78614a',x,.41,z,.064,.9,'wood');
  if(j)k.beam(f,'#8a7659',[x,.73,z-2],[x,.73,z],.05,'wood');
 }
 if(planned)return;
 k.sign(17.8,10.5,'Vertedouro');
 k.interact({type:'info',label:'Barragem',x:18.3,z:11,data:{text:'A água passa pelas três comportas e segue sob a estrada da margem sul.'}});
}
export function treatment(k){
 const f=k.fixed;
 const [u,v]=planned?plant:[7,-26];
 k.house(u,v,4.6,3.4,'#e3d7af','#4d8184','Tratamento de água');
 for(const x of [u+4.5,u+8]){
  k.cyl(f,'#afa894',x,.41,v+1,1.53,.83,'stone');
  k.cyl(f,'#69baba',x,.84,v+1,1.4,.03);
  k.beam(f,'#616f70',[x-1.54,.99,v+1],[x+1.54,.99,v+1],.08);
  k.roundSolid(x,v+1,1.55);
 }
 k.path(u,v+(planned?2.9:4.4),2,planned?2.4:5);
 k.interact({x:u,z:v+2.4,type:'info',label:'Estação de tratamento de água',data:{text:'A água da represa passa por decantação, filtração e desinfecção antes de chegar às casas.'}});
}
