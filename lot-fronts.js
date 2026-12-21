import * as T from './three.module.js';
import {shoreTrack} from './farm-landscape.js?v=0.60.18';
// Trechos baixos de madeira, já agrupados pelo bake estático da região.
export function rail(k,x,z,w,d,h=.72,y=0,color='#ead8ae'){
 const alongX=w>d,n=Math.ceil(Math.max(w,d)/2.6);
 for(let i=0;i<=n;i++){
  const u=i/n-.5;
  k.box(k.fixed,color,x+(alongX?w*u:0),y+h*.5,z+(alongX?0:d*u),.13,h,.13,'wood');
 }
 for(const a of [.34,.77])k.box(k.fixed,color,x,y+h*a,z,w,.095,d,'wood');
 k.solid(x,z,w+.06,d+.06,{height:h,kind:'fence'});
}

export function frontage(k,x,z,offset=0,y=0){
 const door=x+offset,gate=z+2.82;
 for(const side of [-1,1]){
  const edge=x+side*2.78,post=door+side*1.08;
  rail(k,edge,z+1.54,.09,2.56,.68,y);
  rail(k,(edge+post)/2,gate,Math.abs(edge-post),.09,.68,y);
  // Folhas recolhidas para dentro do jardim.
  rail(k,post,gate-.42,.09,.84,.74,y,'#986546');
 }
 k.box(k.fixed,'#d8b990',door,y+.01,z+2.47,1.65,.045,1.5,'earth');
 const walk=k.box(k.fixed,'#d8ccb3',x,y+.014,z+3.77,6,.06,1.35,'stone');
 // Mantém as pontas alinhadas com a calçada vizinha.
 const g=new T.BoxGeometry(1,1,1,18,1,1),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getZ(i);
  p.setZ(i,v+Math.cos(Math.PI*u)*(.062*Math.sin(19*u+x)+.04*Math.cos(31*u+z+v)));
 }
 g.computeVertexNormals();walk.geometry=g;
 for(let i=0;i<6;i++){
  const dx=2.65*Math.sin(x+3.8*i);
  if(Math.abs(dx-offset)<1.1)continue;
  k.ball(k.fixed,i%2?'#ac9b80':'#95ac62',x+dx,y+.021,z+4.42,.125,.037,.096,i%2?'stone':'moss');
 }
}

export function ridingYard(k){
 const wood='#936043',cream='#f1deae',red='#a54f38',f=k.fixed;
 const box=(c,x,y,z,w,h,d)=>k.box(f,c,x,y,z,w,h,d,'wood');
 // Acesso central, livre para a carroça, com duas folhas abertas.
 for(const side of [-1,1]){
  rail(k,side*3.9,19.6,.12,2.8,1.24,0,wood);
  box(red,side*4,2.75,21,.68,.36,.65);
  box(cream,side*4,3.03,21,.76,.17,.73);
 }
 box(red,0,3.26,21,9.4,.19,.94);
 shoreTrack(k,3.1,6,2.9,15);shoreTrack(k,7.8,-2.1,10.6,2.6);shoreTrack(k,12.5,-5.5,2.5,5.5);
 shoreTrack(k,-4,12.5,8,2.6);shoreTrack(k,-8,10,2.6,5);shoreTrack(k,-8,-19,3.4,10);
 // Pista de areia com passagens nas duas cabeceiras.
 for(const x of [-17,1]){
  for(const [a,b] of [[-14,-6],[-2,8]])rail(k,x,(a+b)/2,.12,b-a,1.16);
 }
 for(const z of [-14,8])for(const x of [-13.5,-2.5])rail(k,x,z,7,.12,1.16);
 for(const z of [-11,-3,5])for(const x of [-16,0]){
  box(red,x,.32,z,.24,.64,.24);box(cream,x,.59,z,.27,.12,.27);
 }
 k.sign(-5.3,8.65,'Pista de treino');
 // Três baias abertas para o pátio, com cobertura de duas águas.
 k.floor('#bc9160',12,5,10,-19,.045);
 for(const x of [4,8,12,16])rail(k,x,-19,.14,5,1.32,0,wood);
 rail(k,10,-21.5,12,.16,2.3,0,wood);
 for(const x of [4,8,12,16])box(wood,x,1.32,-16.5,.21,2.64,.21);
 for(const side of [-1,1])box(red,10,2.94,-19+side*1.48,13,.2,3.21).rotation.x=side*.28;
 box(wood,10,3.4,-19,13.25,.2,.24);
 for(const x of [4.8,8.8,12.8]){
  box('#dcad50',x,.31,-18,1.28,.62,.87);k.solid(x,-18,1.28,.87);
  for(const dx of [-.4,.4])box(wood,x+dx,.63,-18,.06,.035,.91);
 }
 shoreTrack(k,5.7,-10,2.6,13);k.sign(3.6,-15,'Estábulo · Baias');
 // Piquete com entrada lateral, cocho e bebedouro.
 k.floor('#81a762',13,12,13,8,.034,'moss');
 for(let j=0;j<18;j++){
  const x=7.2+.65*j,z=(j%2?2.48:13.45)+.24*Math.sin(j*1.61);
  k.plant(x,z,.36+.1*Math.cos(j),j%5?'#90ac5d':'#f3cd76');
 }
 for(const z of [2,14])rail(k,13,z,13,.12,1.1);
 rail(k,19.5,8,.12,12,1.1);
 for(const z of [4,12])rail(k,6.5,z,.12,4,1.1);
 for(const [z,c] of [[4,'#78bfcb'],[12,'#e0bc63']]){
  box(wood,13,.31,z,3,.62,1);box(c,13,.63,z,2.76,.055,.79);
  k.solid(13,z,3,1);
 }
 shoreTrack(k,5.6,8,4,2);k.sign(6.5,10.8,'Piquete · Pasto');
}
