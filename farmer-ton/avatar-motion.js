// Secondary animation layered on the distance-based foot solver, so the
// body/groom never run an independent walking clock or touch collision state.
export const HAIR_BONE_REST=Object.freeze([
 Object.freeze({name:'Trança superior -1',index:24,parent:1,position:Object.freeze([-.255,1.270,-.10])}),
 Object.freeze({name:'Trança inferior -1',index:25,parent:24,position:Object.freeze([-.305,1.105,-.005])}),
 Object.freeze({name:'Trança superior 1',index:26,parent:1,position:Object.freeze([.255,1.270,-.10])}),
 Object.freeze({name:'Trança inferior 1',index:27,parent:26,position:Object.freeze([.305,1.105,-.005])})
]);
const sin=Math.sin,cos=Math.cos,exp=Math.exp,cap=(v,min,max)=>Math.min(max,Math.max(min,v));
const n=(v,d=0)=>Number.isFinite(v)?v:d;
const clamp01=v=>cap(n(v),0,1);
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const joint=()=>({x:0,y:0,z:0});
const settle=(value,x,y,z,alpha)=>{
 value.x=lerp(value.x,x,alpha);
 value.y=lerp(value.y,y,alpha);
 value.z=lerp(value.z,z,alpha);
};
// Pose sheets: normalized, half-second-readable contact -> cushion ->
// transfer -> push -> recovery. These curves drive the FK pose first;
// world-space foot locking only warps the middle of stance afterwards.
const STANCE=[[0,-.13],[.16,0],[.58,.06],[.80,.24],[1,.35]];
const STANCE_RUN=[[0,-.08],[.20,-.045],[.59,.105],[1,.46]];
const WALK_RECOVERY=[[0,0,.35],[.17,.038,.35],[.43,.076,.16],[.67,.060,-.13],[.85,.027,-.15],[1,0,-.13]];
const RUN_RECOVERY=[[0,0,.46],[.15,.105,.48],[.36,.193,.24],[.60,.164,-.15],[.82,.070,-.27],[1,0,-.08]];
const ARM_WALK=[[0,-.27,.11],[.14,-.30,.15],[.37,-.12,.21],[.63,.26,.16],[.78,.26,.12],[1,-.27,.11]];
const ARM_RUN=[[0,-.59,.68],[.13,-.54,.77],[.37,-.14,.68],[.58,.37,.46],[.76,.38,.49],[1,-.59,.68]];
const WALK_WEIGHT=[[0,-.015],[.125,-.038],[.26,-.004],[.41,.036],[.50,-.015]];
const RUN_WEIGHT=[[0,-.016],[.11,-.046],[.27,-.001],[.43,.041],[.50,-.016]];
function curve(rows,t,k){
 let i=1;while(i<rows.length-1&&t>rows[i][0])i++;
 const a=rows[i-1],b=rows[i],v=clamp01((t-a[0])/(b[0]-a[0]));
 return lerp(a[k],b[k],v*v*(3-2*v));
}
// The input phase follows the leg on this same side. The arm follows
// the diagonal pair: right leg forward means left arm forward.
export function oppositeArmPhase(legPhase){return legPhase+Math.PI;}
const armFootLeft={},armFootRight={};
export function sampleArmSwing(phase,run,motion){
 const u=((oppositeArmPhase(phase)/TAU)%1+1)%1,r=clamp01(run);
 // The signed *relative* step matters: whichever foot is ahead, put its
 // own wrist behind it, even during recovery and at the airborne handoff.
 // A small lead/lag in the wrist and shoulder is layered downstream.
 const left=sampleStride(phase,1,1,armFootLeft).footZ,right=sampleStride(oppositeArmPhase(phase),1,1,armFootRight).footZ;
 const diagonal=cap((left-right)/.47,-1,1);
 const pumping=.47*diagonal-.040;
 return lerp(curve(ARM_WALK,u,1),pumping,r)*motion;
}
export function sampleStride(phase,running=0,moving=1,out={}){
 const r=clamp01(running),pace=clamp01(moving),phase01=((phase/TAU)%1+1)%1;
 const stance=lerp(.635,.432,r),stride=lerp(.192,.261,r),ground=phase01<stance;
 const u=ground?0:(phase01-stance)/(1-stance),progress=ground?phase01/stance:0;
 // Matched endpoint derivatives keep foot trajectory continuous at loop
 // boundaries. Key poses control lift and heel/toe release independently.
 const tangent=-2*(1-stance)/stance;
 const returnArc=-1+6*u*u-4*u*u*u+tangent*(2*u*u*u-3*u*u+u);
 out.footZ=stride*(ground?1-2*progress:returnArc)*pace;
 out.lift=ground?0:lerp(curve(WALK_RECOVERY,u,1),curve(RUN_RECOVERY,u,1),r)*pace;
 out.toe=(ground?lerp(curve(STANCE,progress,1),curve(STANCE_RUN,progress,1),r):lerp(curve(WALK_RECOVERY,u,2),curve(RUN_RECOVERY,u,2),r))*pace;
 out.ground=ground;
 return out;
}
export function runSuspension(phase,running,moving){
 const r=clamp01(running),p=clamp01(moving),u=((phase/Math.PI)%1+1)%1;
 // Short airborne arcs are between toe-off and the next foot's contact.
 const airborne=cap((u-.864)/.136,0,1);
 return p*(.012*(1-cos(2*phase))*.5+r*.034*sin(Math.PI*airborne)**1.45);
}
export function createAvatarMotion(){
 const pose={scaleX:1,scaleY:1,scaleZ:1,headPitch:0,headRoll:0,armFollow:0,hipSway:0,run:0,arm:[{shoulder:joint(),swing:0,yaw:0,roll:0,flex:0},{shoulder:joint(),swing:0,yaw:0,roll:0,flex:0}],
  hair:[joint(),joint(),joint(),joint()],pony:joint(),fringe:joint()};
 let last=NaN,weight=0;
 function update({time=0,dt,motion=0,gait=0,runBlend=0,seated=false,suspended=false,carrying=false,acting=false,action=0}={}){
  time=n(time);gait=n(gait)%TAU;
  const d=cap(n(dt,Number.isFinite(last)?time-last:1/60),0,.066);
  last=time;
  const pace=seated||suspended?0:clamp01(motion),
   attack=clamp01(action),run=clamp01(runBlend),paceGoal=pace*(carrying?.75:1)*(acting?.18:1)*(1-.73*attack),
   walk=weight=lerp(weight,paceGoal,1-exp(-d*(paceGoal>weight?19:12))),
   double=2*gait-.20,stride=sin(gait),cycle=((gait/TAU)%1+1)%1,elastic=exp(-d*(walk>0?32:19));
  pose.run=run*pace;
  // Plant and release, not a pogo bounce: compress at the strike, then recover.
  const compression=walk*lerp(curve(WALK_WEIGHT,cycle%.5,1),curve(RUN_WEIGHT,cycle%.5,1),run);
  const targetY=1+compression;
  pose.scaleY=targetY+(pose.scaleY-targetY)*elastic;
  if(seated||suspended){pose.scaleY=1;pose.scaleX=1;pose.scaleZ=1;}
  else {
   const oval=1+.021*walk*stride,volume=1/Math.sqrt(pose.scaleY);
   pose.scaleX=volume*oval;pose.scaleZ=volume/oval;
  }
  pose.headPitch=walk*(.018*cos(double+.52)-.011)-.062*run*walk;
  pose.headRoll=walk*(-.019*stride+.007*sin(gait+.65));
  pose.armFollow=walk*(.054*sin(gait-.36)+.018*cos(double));
  pose.hipSway=lerp(.013,.018,run)*walk*stride;
  const upperFade=1-exp(-d*lerp(22,15,run)),tipFade=1-exp(-d*lerp(13,9,run));
  const idle=seated?.004:suspended?.002:.008,step=pace*(.80+.20*run);
  for(let i=0;i<2;i++){
   const side=i===0?-1:1,base=pose.hair[i*2],tip=pose.hair[i*2+1],arm=pose.arm[i];
   const phase=oppositeArmPhase(gait+i*Math.PI)-.24,f=sin(phase),c=cos(phase);
   const free=walk*(carrying?.03:1);
   // Shoulder/cuff follow different offsets of the same ellipse.
   settle(arm.shoulder,side*free*(.003+.004*c),free*(.002+lerp(.004,.008,run)*c),free*lerp(.007,.012,run)*f,1-exp(-d*33));
   arm.swing=free*(-lerp(.057,.092,run)*f+lerp(.018,.035,run)*sin(2*phase+.34));
   arm.yaw=side*free*(lerp(.032,.056,run)*c+.014*f);
   arm.roll=-side*free*(lerp(.028,.049,run)*cos(phase-.42)+.017*f);
   const armU=(cycle+i*.5+.5)%1;
   arm.flex=free*lerp(curve(ARM_WALK,armU,2),curve(ARM_RUN,armU,2),run);
   // Rapid back-flow on the roots, slower wave in the loose tails. A splayed
   // outward component clears shoulders, the pack, and the hands on the run.
   const wind=pace*(.055+.53*run*run)*(carrying?.83:1);
   const breathing=idle*sin(2.32*time+side*.45);
   const up=(.090+.082*run)*step*sin(double-.46+side*.41)+(.041+.101*run)*step*cos(gait+.25+side*.58);
   const wave=(.083+.091*run)*step*cos(gait-.58+side*.45),twist=(.055+.109*run)*step*sin(gait-.71+side*.50);
   settle(base,breathing+wind+up-.034*attack,twist+side*.119*run*step,side*(.010+.153*run*step+wave),upperFade);
   const dragTip=lerp(1.02,.24,run)*base.x+.115*run*step;
   settle(tip,dragTip+(.048+.123*run)*step*sin(double-1.18+side*.42),
    .61*base.y+(.030+.070*run)*step*sin(gait-1.38+side*.32),lerp(1.10,.38,run)*base.z-.010*side+(.033+.077*run)*step*cos(gait-1.21+side*.37),tipFade);
  }
  settle(pose.pony,idle*sin(time*2.14)+(.16+.24*run)*step*sin(double-.67)+.56*run*step-.026*attack,.064*step*sin(gait-.56),.126*step*sin(gait-.92),tipFade);
  settle(pose.fringe,idle*.42*sin(time*1.68)+(.035+.046*run)*step*sin(double-.40),.018*step*sin(gait-.42),-(.037+.029*run)*step*cos(gait-.36),upperFade);
  return pose;
 }
 return {update,pose};
}
export function applyHairMotion(bones,pose){
 for(let i=0;i<4;i++){const a=pose.hair[i];bones[i]?.rotation.set(a.x,a.y,a.z);}
}
