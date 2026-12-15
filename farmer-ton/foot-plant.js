// Distance-matched contacts: retain the planted point in world coordinates
// while the fixed game controller moves. The FK loop owns heel/toe release;
// an analytic two-joint pose warp holds only the stable portion of stance.
// Techniques: Epic Pose Warping / Lyra, and Simon Clavet's GDC toe locking.
import * as T from '../three.module.js';
import {sampleStride} from './avatar-motion.js?v=0606';
const PI=Math.PI,TAU=PI*2;
const cap=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
function smooth(a,b,v){const t=cap((v-a)/(b-a),0,1);return t*t*(3-2*t);}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
export function makeFootPlacement(group,hips,knees,kneeSupports,feet,actorOrigin=null){
 const mInv=new T.Matrix4(),root=V(),neutral=V(),local=V(),goal=V(),direction=V(),bend=V(),first=V(),second=V(),legKnee=V();
 const q1=Q(),q2=Q(),qGoal=Q(),qRelative=Q(),qWorld=Q(),qSpine=Q(),qPose=Q();
 const yAxis=new T.Vector3(0,1,0),xAxis=new T.Vector3(1,0,0),tmp={};
 const contact=[0,1].map(i=>{
  const r1=knees[i].position.clone(),r2=feet[i].position.clone();
  const a=r1.length(),b=r2.length(),ankleNeutral=hips[i].position.clone().add(r1).add(r2);
  return {contactX:0,contactZ:0,contactYaw:0,holding:false,weight:0,phase:0,phaseLast:0,worldX:0,worldZ:0,targetY:0,toe:0,blend:0,error:0,
   a,b,ankleNeutral,n1:r1.divideScalar(a),n2:r2.divideScalar(b)};
 });
 let lastX=NaN,lastZ=NaN,pelvis=0;
 function clear(){
  for(const p of contact){p.holding=false;p.weight=0;p.error=0;p.phaseLast=0;}
  lastX=NaN;lastZ=NaN;pelvis=0;group.position.y=0;
 }
 function update({gait=0,motion=0,runBlend=0,dt=0,suspended=false,seated=false,acting=false,stationary=0,worldYaw,groundSample}={}){
  if(typeof groundSample!=='function'||!Number.isFinite(worldYaw)||suspended||seated||(acting&&stationary<.003)){clear();return;}
  if(stationary<.003&&motion<.035&&pelvis<.001&&contact[0].weight<.01&&contact[1].weight<.01){clear();return;}
  group.position.y=0;
  group.updateWorldMatrix(true,false);
  mInv.copy(group.matrixWorld).invert();
  group.matrixWorld.decompose(neutral,qSpine,goal);
  // Actor origin before stretch, vertical bounce and torso cant.
  root.setFromMatrixPosition((actorOrigin||group.parent.parent).matrixWorld);
  const teleported=Number.isFinite(lastX)&&Math.hypot(root.x-lastX,root.z-lastZ)>.65;
  lastX=root.x;lastZ=root.z;
  if(teleported){clear();return;}
  const activity=Math.max(stationary,smooth(.08,.54,motion)),r=cap(runBlend,0,1),s=Math.sin(worldYaw),c=Math.cos(worldYaw);
  const ankleBias=cap(root.y-groundSample(root.x,root.z),.025,.12);
  const stance=lerp(.635,.432,r),begin=lerp(.095,.056,r),lockBeg=lerp(.200,.140,r),lockEnd=stance*.78;
  qWorld.setFromAxisAngle(yAxis,worldYaw);qSpine.invert();
  let down=0;
  for(let i=0;i<2;i++){
   const p=contact[i],side=i===0?-1:1,phase=frac(gait/TAU+i*.5);
   p.phase=phase;
   const loop=sampleStride(gait+i*PI,r,motion,tmp);
   const swing=loop.lift,ax=p.ankleNeutral.x+side*.008*activity,az=p.ankleNeutral.z+loop.footZ;
   const wx=root.x+c*ax+s*az,wz=root.z-s*ax+c*az;
   if(phase>=stance||phase<p.phaseLast-.20||activity<.024)p.holding=false;
   if(!p.holding&&p.phaseLast<lockBeg&&phase>=lockBeg&&phase<lockEnd&&activity>.20){
    p.holding=true;p.contactX=wx;p.contactZ=wz;p.contactYaw=worldYaw;
   }
   p.phaseLast=phase;
   const drift=Math.hypot(wx-p.contactX,wz-p.contactZ),turn=Math.abs(wrap(worldYaw-p.contactYaw));
   const mask=activity*(1-smooth(.15,.37,drift))*(1-smooth(.35,1.03,turn));
   const ideal=p.holding?mask*smooth(begin,lockBeg+.035,phase)*(1-smooth(lockEnd,stance,phase)):0;
   p.weight=lerp(p.weight,ideal,1-Math.exp(-cap(dt,0,.065)*35));
   // Window closes before heel strike on the other foot, so swings never get
   // stuck when the input reverses or when we come to a stop against colliders.
   const blend=stationary>0?0:loop.ground?p.weight:p.weight*.12;
   p.worldX=lerp(wx,p.contactX,blend);p.worldZ=lerp(wz,p.contactZ,blend);
   p.targetY=groundSample(p.worldX,p.worldZ)+ankleBias+p.ankleNeutral.y+swing;
   p.blend=blend;p.toe=loop.toe;
   local.set(p.worldX,p.targetY,p.worldZ).applyMatrix4(mInv).sub(hips[i].position);
   const canReach=Math.sqrt(Math.max(.034,(p.a+p.b-.010)**2-local.x*local.x-local.z*local.z));
   // The pelvis follows the planted leg only when it is close to full
   // extension: no knee snapping or perpetual squatting in a run.
   const demand=Math.max(0,-local.y-canReach)*Math.max(blend,.15)*activity;
   down=Math.max(down,demand);
  }
  pelvis=stationary>0?0:lerp(pelvis,cap(down,0,.057),1-Math.exp(-cap(dt,0,.065)*(down>pelvis?28:17)));
  group.position.y=-pelvis;
  group.updateWorldMatrix(true,false);mInv.copy(group.matrixWorld).invert();
  for(let i=0;i<2;i++){
   const p=contact[i],side=i===0?-1:1,blend=p.blend;
   local.set(p.worldX,p.targetY,p.worldZ).applyMatrix4(mInv);
   if(activity<.003){p.error=0;continue;}
   direction.subVectors(local,hips[i].position);
   const length=direction.length();
   if(length<.022||!Number.isFinite(length))continue;
   direction.multiplyScalar(1/length);
   const d=cap(length,Math.abs(p.a-p.b)+.012,p.a+p.b-.0045);
   p.error=length-d;
   const axial=(d*d+p.a*p.a-p.b*p.b)/(2*d),fold=Math.sqrt(Math.max(0,p.a*p.a-axial*axial));
   bend.set(side*.045,0,1).addScaledVector(direction,-bend.dot(direction)).normalize();
   legKnee.copy(direction).multiplyScalar(axial).addScaledVector(bend,fold);
   first.copy(legKnee).normalize();
   second.copy(direction).multiplyScalar(d).sub(legKnee).normalize();
   q1.setFromUnitVectors(p.n1,first);
   second.applyQuaternion(qRelative.copy(q1).invert());
   q2.setFromUnitVectors(p.n2,second);
   // Preserve the call-independent idle and non-walking poses and the art's
   // stable A-pose seam while inheriting the ankle's true ground orientation.
   const mix=stationary>0?stationary:activity*(.73+Math.min(.27,blend*.33));
   hips[i].quaternion.slerp(q1,mix);knees[i].quaternion.slerp(q2,mix);
   kneeSupports[i].quaternion.copy(qPose.identity()).slerp(knees[i].quaternion,.51);
   const rise=groundSample(p.worldX+s*.065,p.worldZ+c*.065)-groundSample(p.worldX-s*.065,p.worldZ-c*.065);
   qGoal.setFromAxisAngle(xAxis,cap(-rise/.13,-.24,.24)*blend+p.toe);
   qGoal.premultiply(qWorld).premultiply(qSpine);
   qRelative.copy(hips[i].quaternion).multiply(knees[i].quaternion).invert();
   qGoal.premultiply(qRelative);
   feet[i].quaternion.slerp(qGoal,activity);
  }
 }
 return {update,clear,contact};
}
