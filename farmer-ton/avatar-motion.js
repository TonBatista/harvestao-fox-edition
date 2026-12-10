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
// Shared visual stride. These values do not change travel physics or collisions.
export function sampleStride(phase, running=0, moving=1, out={}){
 const r=clamp01(running), pace=clamp01(moving);
 const phase01=((phase/TAU)%1+1)%1;
 const stance=lerp(.62,.411,r);
 const stride=lerp(.204,.287,r);
 const ground=phase01<stance;
 const u=ground?0:(phase01-stance)/(1-stance);
 const tangent=-2*(1-stance)/stance;
 const returnArc=-1+6*u*u-4*u*u*u+tangent*(2*u*u*u-3*u*u+u);
 const footZ=stride*(ground?1-2*phase01/stance:returnArc)*pace;
 // Running folds the knee earlier, then reaches ahead for a readable landing.
 const lift=ground?0:sin(Math.PI*u)**2*(lerp(.096,.249,r)+r*.050*cos(Math.PI*u))*pace;
 const toe=ground?(.09*lerp(.28,1,r)*sin(Math.PI*phase01/stance)**3):r*(.47*sin(Math.PI*u)*cos(Math.PI*u)-.18*sin(Math.PI*u)**2);
 out.footZ=footZ;out.lift=lift;out.toe=toe;out.ground=ground;return out;
}
export function runSuspension(phase,running,moving){
 const r=clamp01(running),p=clamp01(moving),u=((phase/Math.PI)%1+1)%1;
 // Short airborne arcs are between toe-off and the next foot's contact.
 const airborne=cap((u-.822)/.178,0,1);
 return p*(.021*(1-cos(2*phase))*.5+r*.095*sin(Math.PI*airborne)**1.22);
}
export function createAvatarMotion(){
 const pose={scaleX:1,scaleY:1,scaleZ:1,headPitch:0,headRoll:0,armFollow:0,hipSway:0,run:0,arm:[{shoulder:joint(),swing:0,yaw:0,roll:0,flex:0},{shoulder:joint(),swing:0,yaw:0,roll:0,flex:0}],
  hair:[joint(),joint(),joint(),joint()],pony:joint(),fringe:joint()};
 let last=NaN;
 function update({time=0,dt,motion=0,gait=0,runBlend=0,seated=false,suspended=false,carrying=false,acting=false,action=0}={}){
  time=n(time);gait=n(gait)%TAU;
  const d=cap(n(dt,Number.isFinite(last)?time-last:1/60),0,.066);
  last=time;
  const pace=seated||suspended?0:clamp01(motion),
   attack=clamp01(action),run=clamp01(runBlend),walk=pace*(carrying?.75:1)*(acting?.18:1)*(1-.73*attack),
   double=2*gait-.20,stride=sin(gait),support=cos(double),elastic=exp(-d*(walk>0?27:19));
  pose.run=run*pace;
  // Plant and release, not a pogo bounce: compress at the strike, then recover.
  const compression=-walk*lerp(.049,.067,run)*support+walk*.012*run*sin(double-.44);
  const targetY=1+compression;
  pose.scaleY=targetY+(pose.scaleY-targetY)*elastic;
  if(seated||suspended){pose.scaleY=1;pose.scaleX=1;pose.scaleZ=1;}
  else {
   const oval=1+.021*walk*stride,volume=1/Math.sqrt(pose.scaleY);
   pose.scaleX=volume*oval;pose.scaleZ=volume/oval;
  }
  pose.headPitch=walk*(.032*cos(double+.52)-.018)-.112*run*walk;
  pose.headRoll=walk*(-.033*stride+.011*sin(gait+.65));
  pose.armFollow=walk*(.054*sin(gait-.36)+.018*cos(double));
  pose.hipSway=lerp(.023,.033,run)*walk*stride;
  const upperFade=1-exp(-d*lerp(22,15,run)),tipFade=1-exp(-d*lerp(13,9,run));
  const idle=seated?.004:suspended?.002:.008,step=pace*(.80+.20*run);
  for(let i=0;i<2;i++){
   const side=i===0?-1:1,base=pose.hair[i*2],tip=pose.hair[i*2+1],arm=pose.arm[i];
   const phase=gait+i*Math.PI-.24,f=sin(phase),c=cos(phase);
   const free=walk*(carrying?.03:1);
   // Shoulder/cuff follow different offsets of the same ellipse.
   settle(arm.shoulder,side*free*(.008+.009*c),free*(.005+lerp(.029,.046,run)*c),free*lerp(.038,.056,run)*f,1-exp(-d*33));
   arm.swing=free*(-lerp(.124,.181,run)*f+lerp(.052,.075,run)*sin(2*phase+.34));
   arm.yaw=side*free*(lerp(.085,.125,run)*c+.026*f);
   arm.roll=-side*free*(lerp(.071,.114,run)*cos(phase-.42)+.036*f);
   arm.flex=free*(lerp(.171,.741,run)+lerp(.10,.21,run)*(.5+.5*sin(phase-.60)));
   // Rapid back-flow on the roots, slower wave in the loose tails. A splayed
   // outward component clears shoulders, the pack, and the hands on the run.
   const wind=pace*(.09+1.18*run*run)*(carrying?.83:1);
   const breathing=idle*sin(2.32*time+side*.45);
   const up=(.104+.125*run)*step*sin(double-.46+side*.41)+(.041+.101*run)*step*cos(gait+.25+side*.58);
   const wave=(.083+.091*run)*step*cos(gait-.58+side*.45),twist=(.055+.109*run)*step*sin(gait-.71+side*.50);
   settle(base,breathing+wind+up-.034*attack,twist+side*.119*run*step,side*(.010+.225*run*step+wave),upperFade);
   const dragTip=lerp(1.02,.24,run)*base.x+.115*run*step;
   settle(tip,dragTip+(.055+.206*run)*step*sin(double-1.18+side*.42),
    .61*base.y+(.030+.070*run)*step*sin(gait-1.38+side*.32),lerp(1.10,.38,run)*base.z-.010*side+(.033+.077*run)*step*cos(gait-1.21+side*.37),tipFade);
  }
  settle(pose.pony,idle*sin(time*2.14)+(.16+.24*run)*step*sin(double-.67)+.98*run*step-.026*attack,.064*step*sin(gait-.56),.126*step*sin(gait-.92),tipFade);
  settle(pose.fringe,idle*.42*sin(time*1.68)+(.035+.046*run)*step*sin(double-.40),.018*step*sin(gait-.42),-(.037+.029*run)*step*cos(gait-.36),upperFade);
  return pose;
 }
 return {update,pose};
}
export function applyHairMotion(bones,pose){
 for(let i=0;i<4;i++){const a=pose.hair[i];bones[i]?.rotation.set(a.x,a.y,a.z);}
}
