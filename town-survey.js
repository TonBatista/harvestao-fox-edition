// Authoring grid -> walkable metres. End points and both stream crossings
// stay fixed. Cubic ease is continuous at the joins.
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const zone=(z,a,b,d)=>ease((z-a)/d)*ease((b-z)/d);
export function survey(x,z){
 const edge=ease((32-Math.abs(x))/16);
 if(!edge)return [x,z];
 const north=zone(z,-27,22,8),south=zone(z,36,94,11);
 if(!north&&!south)return [x,z];
 const dx=north*(-.169*z-.4*Math.sin(z*.13))+
  south*(4.1*Math.sin((z-38)*.095)-.025*(z-41));
 const dz=north*(.145*x+.8*Math.sin(x*.19))+south*(.135*x+1.28*Math.sin(.16*x));
 return [x+edge*dx,z+edge*dz];
}
export function unsurvey(x,z){
 if(Math.abs(x)>=32||z<=-27||z>=94||z>=22&&z<=36)return [x,z];
 let a=x,b=z;
 for(let i=0;i<38;i++){
  const [u,v]=survey(a,b);
  if(Math.abs(u-x)+Math.abs(v-z)<.00001)break;
  a+=x-u;b+=z-v;
 }
 return [a,b];
}
export function yaw(x,z){
 const [a,b]=survey(x-.25,z),[u,v]=survey(x+.25,z);
 return -Math.atan2(v-b,u-a)
}
