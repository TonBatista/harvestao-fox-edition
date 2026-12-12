import {wrapAngle} from './trailer-physics.js?v=0.47';

// Front shoulder and belly are solid. The swaying muzzle and tail are not.
export function horseFootprint({x,z,angle},scale){
 const sin=Math.sin(angle),cos=Math.cos(angle);
 return [[-.41,.31],[.10,.34],[.58,.32],[1.02,.26],[1.35,.17]].map(([offset,r])=>({
  x:x+sin*offset*scale,z:z+cos*offset*scale,r:r*scale
 }));
}

export function horseDrive(angle,input,dt,attached){
 const raw=wrapAngle(input-angle),reverse=Math.abs(raw)>2.19;
 const delta=wrapAngle(raw+(reverse?Math.PI:0));
 const step=dt*(attached?2.8:4.4);
 return {angle:wrapAngle(angle+Math.max(-step,Math.min(step,delta))),
  reverse,factor:(reverse?(attached?-.48:-.57):1)*(1-Math.min(.60,Math.abs(delta)*.25))};
}

export function horseStep(current,sx,sz,turn,footprint,field){
 const start=footprint(current),angle=current.angle+turn;
 const proposal=(dx,dz,a)=>({x:current.x+dx,z:current.z+dz,angle:a});
 const distance=Math.hypot(sx,sz),choices=[];
 if(distance>1e-8){
  const full=proposal(sx,sz,angle),slide=field.slide(footprint(full),sx,sz);
  // Translation without turning matters: if the head is against a trunk, rotating the
  // shoulder/body first can prevent a perfectly clear retreat along the current heading.
  choices.push(full,proposal(sx,sz,current.angle));
  for(const [dx,dz] of [slide,[sx,0],[0,sz]]){
   if(Math.hypot(dx,dz)>1e-8&&dx*sx+dz*sz>0)choices.push(proposal(dx,dz,angle),proposal(dx,dz,current.angle));
  }
  // Small nudges to either side are limited to the commanded hemisphere and used only
  // once already embedded (e.g. an existing save). Every nudge is still swept and checked.
  if(!field.allows(start,[]))for(const spread of [.42,.84,1.13])for(const sign of [-1,1]){
   const c=Math.cos(spread),s=Math.sin(spread)*sign;
   choices.push(proposal((sx*c-sz*s)*.7,(sx*s+sz*c)*.7,current.angle));
  }
 }
 if(Math.abs(turn)>1e-8)choices.push(proposal(0,0,angle));
 return choices.find(after=>field.allows(footprint(after),start,{strict:true}));
}

