import {ridge} from './serra-course.js';
import * as T from './three.module.js';
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export const landing={x:-2.48,z:-7.15};
export function serraHeight(x,z){
 const ground=3.5*smooth((-z-1)/14);
 // Continuidade do paredão sob a entrada de água na divisa da região.
 if(z<-14&&x>1)return ground+(ridge(12,x+77,-103,true)-12)*smooth((-14-z)/2);
 const plateau=1-smooth((Math.hypot(Math.max(0,Math.abs(x+6)-1.6),z+9.6)-3.05)/2.8);
 return ground+(2.68-ground)*plateau;
}
// Centro e semilargura de cada seção, da nascente ao poço.
export const course=[
 [12,7.89,-16,1.42],[10,7.77,-14.32,1.06],[7,7.67,-14.65,1.19],
 [4,7.58,-14.17,1.02],[1,7.47,-14.34,1.22],[-2,7.36,-14.91,1.09],
 [-4.8,7.27,-14.68,1.28],[-5.82,7.22,-13.88,1.19],[-6,7.16,-12.85,1.24],
 [-6,6.98,-12.48,1.27],[-6,6.42,-12.22,1.34],[-6,5.18,-11.95,1.42],
 [-6,3.92,-11.73,1.51],[-6,2.76,-11.47,1.62]
];
export function falls(k,waterMaterial){
 const g=new T.Group();g.userData.absoluteSurface=true;k.fixed.add(g);
 const river=waterMaterial(k,0x42acb2),fall=waterMaterial(k,0x80d5db,'fall');
 const rows=course.map(([x,y,z,w],i)=>{
  const a=course[Math.max(0,i-1)],b=course[Math.min(course.length-1,i+1)],angle=Math.atan2(b[2]-a[2],b[0]-a[0]);
  if(i===0)return [x,y,z,-w,0];
  return [x,y,z,-Math.sin(angle)*w,Math.cos(angle)*w];
 });
 function sheet(list,mat){
  const p=[],idx=[],uv=[];
  let distance=0;
  list.forEach(([x,y,z,u,v],i)=>{
   if(i)distance+=Math.hypot(x-list[i-1][0],z-list[i-1][2]);
   for(let j=0;j<=12;j++){
    const t=j/6-1,n=p.length/3;
    p.push(x+t*u,y,z+t*v+(Math.abs(z)===16?0:.062*Math.sin(t*14)));
    uv.push(t,distance);
    if(i&&j)idx.push(n-14,n-1,n,n-14,n,n-13);
   }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat);m.receiveShadow=true;g.add(m);
 }
 sheet(rows.slice(0,9),river);sheet(rows.slice(8),fall);
 const outlet=[];
 for(let i=0;i<=102;i++){
  const z=i===102?16:-8.5+i*.24;
  outlet.push([-5.9,serraHeight(-5.9,z)+.061-.00034*i,z,1.48+.036*Math.sin(i*.43),0]);
 }
 sheet(outlet,river);
 k.ball(g,waterMaterial(k,0x42acb2,'pool'),-6,2.717,-9.6,3.04,.065,2.52).castShadow=false;
 k.roundSolid(-6,-9.6,3.18);k.solid(-5.9,-3.3,3.1,10.5);k.solid(-5.9,10.25,3.1,11.5);
 for(let i=0;i<9;i++){
  const [x,y,z,u,v]=rows[i];
  if(i<7)k.ball(g,0x7e8074,x,y-2.51,z-(i===6?.45:0),2.7,2.37,1.86,'stone');
  else if(i===7)k.box(g,0x77776c,-6,4.86,-14.15,3.4,4.36,2.49,'stone');
  for(const side of [-1,1]){
   if(i===0&&side===1||i===6&&side===-1)continue;
   const a=x+side*u*1.33,b=z+side*v*1.33;
   k.ball(g,i%2?0x858475:0x707769,a,y-.46,b,i>=7?.62:1.42,.85,.89,'stone');
   k.ball(g,0x72914e,a,y+.23,b,i>=7?.58:.92,.27,.75,'moss');
   if(i<7&&(side===-1||i%2===0)){
    const tree=k.tree(a,b,.65+.14*(i%4));g.add(tree);tree.position.y=y+.31;
   }
   if(i<7)for(let j=0;j<4;j++)k.ball(g,j%2?0xa19d8b:0x80877d,a+j*.54-.72,y+.12,b-side*v*.29,.33,.18+(j%3)*.11,.31,'stone');
  }
 }
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const x=-6+s*(1.98+.2*Math.cos(i*3)),y=2.85+i*.62;
  k.ball(g,[0x747367,0x898478,0x999689][i%3],x,y,-12.42,.85,.59,1.02,'stone');
  if(i%2===0)k.ball(g,0x71894b,x,y+.4,-12.01,.71,.19,.64,'moss');
 }
 for(let i=0;i<36;i++){
  const t=i*2.4;
  k.ball(g,i%3?0xe2f6ef:0xabdedc,-6+Math.cos(t)*(1.6-i*.015),2.785+.045*Math.sin(i),-11.29+Math.sin(t)*.34,.18,.065+.024*(i%3),.15).castShadow=false;
 }
 // Franja de água translúcida na frente dos ombros, com o rosto livre.
 const veil=waterMaterial(k,0xa5e2ea,'fall');
 veil.transparent=true;veil.opacity=.39;veil.depthWrite=false;
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const dx=side*(.38+i*.16);
  sheet([[ -6+dx,5.56,-11.99,.052,0],[-6+dx,4.1,-11.45,.074,0],[-6+dx,2.79,-10.93,.105,0]],veil);
 }
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xe4fbff}),40);
 spray.material.userData.regionOwned=true;spray.userData.absoluteSurface=true;spray.frustumCulled=false;
 const d=new T.Object3D();k.dynamic.add(spray);
 k.animate((dt,time)=>{
  for(let i=0;i<40;i++){
   const t=(i*.618+time*(.84+(i%5)*.11))%1;
   d.position.set(-6+Math.sin(8*i)*1.44,2.84+2.7*t*(1-t),-11.4+t*(.53+i%4*.29));
   d.scale.setScalar(.054*(1-t));d.updateMatrix();spray.setMatrixAt(i,d.matrix);
  }spray.instanceMatrix.needsUpdate=true;
 });
 // Margem leste da piscina, fora da ponte e da trilha da mina.
 for(let i=0;i<6;i++)k.ball(k.fixed,0xb4ac96,-1.45-i*.21,.035,-5.23-i*.39,.42,.072,.31,'stone');
 k.sign(-1.37,-6.47,'Banho na queda');
 k.interact({...landing,type:'waterfall',label:'Relaxar na cachoeira',radius:1.24});
}
