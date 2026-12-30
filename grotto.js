import {cave} from './costao.js';
// Paired portals. The original shuttered drift remains intact.
export function arch(k,x,y,z,size){
 const f=k.fixed,mat='#795033';
 k.box(f,'#22212a',x,y+1.01*size,z+.36,1.96*size,2.02*size,.10);
 for(let i=0;i<=10;i++){
  const a=i*Math.PI/10,r=.48+.09*Math.sin(i*17);
  k.ball(f,['#766458','#968776','#817565'][i%3],x+1.07*size*Math.cos(a),y+size*(1.26+.88*Math.sin(a)),z+.09,size*r,size*r,.39,'stone');
 }
 for(const side of [-1,1]){
  const u=x+side*size;
  k.ball(f,'#77695c',u,y+.58*size,z,.59*size,.92*size,.53,'stone');
  k.box(f,mat,u,y+.96*size,z+.48,.18,1.95*size,.22,'wood');
  k.beam(f,'#a27847',[u,y+1.38*size,z+.51],[x+side*.56*size,y+1.91*size,z+.51],.074,'wood');
 }
 k.box(f,'#956941',x,y+1.93*size,z+.53,2.64*size,.19,.25,'wood');
 const u=x+.72*size;
 k.box(f,'#ffc468',u,y+1.45*size,z+.62,.15,.24,.14);
 for(const v of [1.29,1.61])k.box(f,'#4e3931',u,y+v*size,z+.62,.21,.065,.2);
 k.solid(x,z,3.08*size,.95);
}
export function coastCave(k,height){
 const {x,y,z}=cave,f=k.fixed;
 for(let j=0;j<9;j++){
  const a=j*Math.PI/8;
  k.ball(f,j%2?'#776960':'#928977',x+1.65*Math.cos(a),y+.6+1.44*Math.sin(a),z-1.29,.9,1.14,.85,'stone');
 }
 arch(k,x,y,z-.96,1.05);
 for(const side of [-1,1]){
  let last;
  for(let i=0;i<=14;i++){
   const t=.22+i*.05,u=110+28*t+side*.89,v=-34-21*t+side*1.18;
   const h=height(u,v,true);
   k.cyl(f,'#785539',u,h+.32,v,.074,.91,'wood');
   const pt=[u,h+.68,v];
   if(last)k.beam(f,'#b89663',last,pt,.04,'wood');
   last=pt;
  }
 }
 const sign=k.sign(115,-40,'Gruta • a pé');sign.position.y=height(115,-40);sign.updateMatrix();
 k.portal({x,z,to:'mine',spawn:[3,-2.85],label:'Gruta • Mina da Lua',radius:1.04,autoRadius:.61});
}
