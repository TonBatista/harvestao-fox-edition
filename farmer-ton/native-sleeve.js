import * as T from '../three.module.js';
import {REST} from './weights.js?v=3';
// Arm-cage section, in the approved FBX bind pose. Derived from the same
// positions, normals and already-authored skin weights as the exposed arm.
const sm=T.MathUtils.smoothstep;
const b=(skin,i,k)=>skin.getComponent(i,k);
const axes=[-1,1].map(side=>{
 const shoulder=new T.Vector3(...REST.shoulder);shoulder.x*=side;
 const elbow=new T.Vector3(...REST.elbow);elbow.x*=side;
 const grip=new T.Vector3(...REST.grip);grip.x*=side;
 const axis=grip.clone().sub(shoulder),unit=axis.clone().normalize(),elbowArc=elbow.clone().sub(shoulder).dot(unit),end=axis.length();
 return {shoulder,elbow,grip,unit,elbowArc,end,ids:new Set(side<0?[2,10,14,16,18]:[3,11,15,17,19])};
});
export function nativeSleeveCage(source){
 const p=source.attributes.position,n=source.attributes.normal,si=source.attributes.skinIndex,sw=source.attributes.skinWeight;
 const data=new Float32Array(p.count*2),normalOffset=new Float32Array(p.count*3),points=new Map();
 const q=new T.Vector3(),d=new T.Vector3(),r=new T.Vector3(),center=new T.Vector3(),normal=new T.Vector3();
 for(let i=0;i<p.count;i++){
  q.fromBufferAttribute(p,i);const {shoulder,elbow,grip,unit,elbowArc,end,ids}=axes[q.x>=0?1:0];
  d.copy(q).sub(shoulder);const t=d.dot(unit),armWeight=[0,1,2,3].reduce((sum,k)=>sum+(ids.has(b(si,i,k))?b(sw,i,k):0),0);
  if(t<elbowArc)center.copy(shoulder).lerp(elbow,Math.max(0,t/elbowArc));
  else center.copy(elbow).lerp(grip,Math.min(1,(t-elbowArc)/(end-elbowArc)));
  r.copy(q).sub(center).addScaledVector(unit,-d.copy(q).sub(center).dot(unit));
  const radius=r.length(),normalReach=1-sm(radius,.107,.139),sleeveStart=sm(t,-.099,-.047),armBlend=sm(armWeight,.27,.79);
  // The cuff lands at the native transition from forearm to leather gauntlet,
  // deliberately leaving wrist and fingers untouched.
  const stop=end-.089,cuff=sm(t,stop-.030,stop-.022)*(1-sm(t,stop-.010,stop+.003)),
   sleeve=sleeveStart*(1-sm(t,stop-.010,stop+.010))*normalReach*armBlend;
  data[i*2]=sleeve;data[i*2+1]=sleeve*cuff;
  if(sleeve>.12){
   normal.fromBufferAttribute(n,i).addScaledVector(unit,-normalFrom(n,i,unit)).normalize();
   if(radius>1e-5)r.multiplyScalar(1/radius);
   if(normal.dot(r)<.25)normal.copy(r);else normal.lerp(r,.24).normalize();
   const elbowCrease=(.42+.58*sm(Math.abs(t-elbowArc),.012,.035));
   const push=(.005+.005*elbowCrease+.004*cuff)*sleeve;
   normalOffset.set([normal.x*push,normal.y*push,normal.z*push],i*3);
  }
  // Smooth across duplicate UVs so the sleeve cannot split at a seam.
  const k=q.toArray().map(n=>Math.round(n*1e5)).join('/');
  if(!points.has(k))points.set(k,[]);points.get(k).push(i);
 }
 for(const ids of points.values())if(ids.length>1){
  const x=ids.reduce((s,i)=>s+normalOffset[3*i],0)/ids.length,y=ids.reduce((s,i)=>s+normalOffset[3*i+1],0)/ids.length,z=ids.reduce((s,i)=>s+normalOffset[3*i+2],0)/ids.length;
  for(const i of ids)normalOffset.set([x,y,z],3*i);
 }
 return {attribute:new T.Float32BufferAttribute(data,2),offset:normalOffset};
}
function normalFrom(n,i,v){return n.getX(i)*v.x+n.getY(i)*v.y+n.getZ(i)*v.z;}
