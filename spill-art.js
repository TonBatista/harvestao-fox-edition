import {valleyHeight} from './v5-layout.js';
import {bankPlants} from './river-art.js';
import * as T from './three.module.js';
import {waterMaterial} from './water-art.js?v=0.61.11';
import {spans,stage,reachZ,breadth,crest,joinX} from './east-spill.js';
export function spill(k){
 const f=k.fixed,stone='#887862',cream='#c6b799';
 const pos=[],uv=[],idx=[];
 for(let i=0;i<=224;i++){
  const x=-8+i*.25,z=reachZ(x),h=stage(x),r=breadth(x);
  for(const side of [-1,1]){
   pos.push(x,h,z+side*r);uv.push(side,x);
   if(i%3===0&&x>9&&x<41&&!spans.some(([a])=>Math.abs(x-a)<3.65)){
    const q=.5+.2*Math.sin(i*3.28+side);
    k.ball(f,i%3?stone:'#a89473',x,h-.12,z+side*(r+.03+.16*Math.sin(i)),q,.37+.15*Math.cos(i),q*.86,'stone');
    if(i%12===0)bankPlants(k,x,z+side*(r+1.65),i);
    if(i%15===0&&x<31)for(let a=0;a<4;a++){
     const u=x+.37*a,v=reachZ(u)+side*(breadth(u)+1.62+.53*Math.sin(a*4));
     bankPlants(k,u,v,i+a);
    }
   }
  }
  const j=i*2;if(j)idx.push(j-2,j-1,j,j,j-1,j+1);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 f.add(new T.Mesh(g,waterMaterial(k,0x4daeb1)));
 // Strata support the high bridge above the new cut.
 for(const side of [-1,1])for(let i=0;i<22;i++){
  const x=28+i*.79,z=reachZ(x)+side*(breadth(x)+.49);
  for(let j=0;j<3;j++){
   const h=stage(x)+.38+j*.8;
   if(x<31&&j>0||x>42&&j>1)continue;
   k.ball(f,['#836343','#987450','#a88760'][j],x,h,z+side*.31*j,.75,.62,.44+.14*Math.sin(i+j),'stone');
  }
 }
 const fall=waterMaterial(k,0x83ced7,'fall'),z=reachZ(crest);
 for(let j=0;j<=4;j++){
  const v=z-2.46+j*1.23;
  k.box(f,stone,crest,5.35,v,1.85,2.53,.26,'stone');
  k.box(f,cream,crest,6.63,v,1.96,.18,.35,'stone');
  if(j===4)continue;
  const sheet=new T.PlaneGeometry(1.03,1.49).rotateY(Math.PI/2).translate(crest+.62,5.37,v+.615);
  f.add(new T.Mesh(sheet,fall));k.box(f,'#75cbd0',crest+.29,6.09,v+.615,.69,.055,1.03);
  for(let n=0;n<5;n++)k.ball(f,'#cdf0dd',crest+.8+.18*Math.cos(n+j),4.73,v+.17+.215*n,.51,.14,.27);
 }
 for(const s of [-1,1]){
  k.box(f,cream,crest,5.52,z+3.11*s,2.6,2.17,1.21,'stone');
  k.solid(crest,z+3.11*s,2.6,1.21);
 }
 // Reservoir gauge and coping, away from the traffic lane.
 for(let j=0;j<7;j++)k.box(f,j%2?'#a65335':'#ede2c7',8.08,4.88+j*.22,z+2.41,.12,.21,.18);
 for(const side of [-1,1])for(let j=0;j<9;j++){
  const x=8+j*.63,bank=reachZ(x)+side*(breadth(x)+.37);
  k.ball(f,j%2?'#a98b6d':'#86715c',x,stage(x)+.18,bank,.57,.43+.26*Math.cos(j*3.6),.45,'stone');
 }
 const plaque=k.sign(7,-99.4,'Vertedouro · Represa Morelli');
 plaque.position.y=valleyHeight(7,-99.4);plaque.updateMatrix();
 for(const [x,side,d,s] of [[12,-1,3.3,.88],[14,-1,3.6,.72],[19,1,3.4,.95],[22,1,3.7,.82],[25,-1,2.8,.77],[28,-1,3,.97]]){
  const v=reachZ(x)+side*(breadth(x)+d);
  const tree=k.tree(x,v,s,side===1?2:4);
  tree.position.y=valleyHeight(x,v,true)-.07;tree.updateMatrix();
 }
 k.interact({type:'info',label:'Barragem',x:7,z:-99,data:{text:'Da represa, a água segue para o rio da serra e deságua no mar.'}});
 for(const [a,b,h,len] of spans){
  // Abutments are outside the wet section. Two side trusses leave the throat open.
  for(const side of [-1,1]){
   const toe=b+side*(len-.37);
   k.box(f,stone,a,h-.77,toe,5.78,1.36,.69,'stone');
   k.box(f,cream,a,h-.24,toe,5.98,.23,.84,'stone');
   for(const dx of [-2.64,2.64]){
    const x=a+dx;
    k.beam(f,'#67452e',[x,h-1.18,toe],[x,h-.24,b+side*.58],.18,'wood');
    k.box(f,'#583b26',x,h-.9,b+side*(len-1),.28,1.53,.28,'wood');
   }
  }
  const count=Math.ceil(len*5);
  for(let j=0;j<count;j++)k.box(f,j%3?'#ac7746':'#cb9762',a,h-.09,b-len+(j+.5)*2*len/count,5.84,.18,2*len/count-.009,'bridgeOak');
  for(const side of [-1,1]){
   const x=a+2.82*side;
   k.box(f,stone,x,h-.37,b,.31,.61,2*len,'stone');
   for(let j=0;j<=8;j++)k.box(f,'#805338',x,h+.39,b-len+j*len/4,.17,.92,.17,'wood');
   for(const dh of [.36,.84])k.box(f,'#936440',x,h+dh,b,.16,.12,2*len,'wood');
   k.solid(x,b,.18,2*len);
  }
 }
}
