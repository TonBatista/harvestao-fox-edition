import {contact} from './vehicle-collisions.js?v=0.60.18';
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const isStump=c=>!!c&&!!(c.stumpId||c.kind==='low-stump')&&c.jumpable&&c.height>0&&c.height<=.52;

export function horseHopPose(plan,phase){
 const p=clamp(phase,0,1);
 // Ease just the speed at takeoff/landing, not the height or horizontal direction.
 const along=p-.025*Math.sin(p*Math.PI*2);
 return {x:plan.x+plan.dx*plan.distance*along,z:plan.z+plan.dz*plan.distance*along,
  angle:plan.angle,progress:p,height:p>0&&p<1?plan.apex*Math.sin(Math.PI*p)**.93:0};
}

export function horseHopClearsStump(plan,p,scale){
 const c=plan.obstacle,dx=plan.dx,dz=plan.dz;
 if(p.height>=c.height+.048)return true;
 // The governing clearance is the hooves. The sweep still uses the full horse
 // against other solids, and must end outside the stump with all four feet.
 for(const offset of [-.68,.68])for(const side of [-.18,.18]){
  const x=p.x+(dx*offset+dz*side)*scale,z=p.z+(dz*offset-dx*side)*scale;
  if(contact({x,z,r:.13*scale},c).depth>1e-6)return false;
 }
 return true;
}

export function planHorseHop(origin,direction,stumps,{footprint,available,speed,scale=1}){
 const magnitude=Math.hypot(direction.x,direction.z);
 if(!(magnitude>.01)||speed<2.65)return null;
 const dx=direction.x/magnitude,dz=direction.z/magnitude,angle=Math.atan2(dx,dz);
 const pose={...origin,angle},start=footprint(pose);
 const front=Math.max(...start.map(c=>(c.x-pose.x)*dx+(c.z-pose.z)*dz+c.r));
 const rear=Math.max(...start.map(c=>(pose.x-c.x)*dx+(pose.z-c.z)*dz+c.r));
 let nearest=Infinity,target=null,targetAlong=0;
 for(const c of stumps){
  if(!isStump(c))continue;
  const rx=c.x-pose.x,rz=c.z-pose.z,along=rx*dx+rz*dz,cross=Math.abs(rx*dz-rz*dx),radius=c.r??Math.hypot(c.w||0,c.d||0)*.5;
  if(along<.2||cross>radius+.25*scale)continue;
  const gap=along-radius-front;
  if(gap<-.10||gap>.64||gap>=nearest)continue;
  nearest=gap;target=c;targetAlong=along;
 }
 if(!target||!available(start,[],target))return null;
 const radius=target.r??Math.hypot(target.w||0,target.d||0)*.5;
 const distance=targetAlong+radius+rear+.53,apex=Math.max(.92,target.height+.67);
 const plan={x:pose.x,z:pose.z,dx,dz,angle,distance,duration:clamp(distance/Math.max(4,speed),.48,.78),apex,obstacle:target,progress:0};
 for(let i=0;i<=32;i++){
  const p=horseHopPose(plan,i/32);
  if(!available(footprint(p),[],i===32?null:target)||!horseHopClearsStump(plan,p,scale))return null;
 }
 return plan;
}
