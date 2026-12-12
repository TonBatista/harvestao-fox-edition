import {findDogPath,dogSegmentClear} from './companion-dog.js?v=0.58.8';
import {horseStep} from './horse-movement.js?v=0.60.11';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

export function planHorseRecall(horse,player,fieldAt,footprint,portals=[]){
 // Cache the local obstacle snapshots during this plan, not across frames.
 const fields=new Map();
 function field(x,z){
  const a=Math.floor(x/2),b=Math.floor(z/2),key=a+','+b;
  if(!fields.has(key))fields.set(key,fieldAt(a*2+1,b*2+1));
  return fields.get(key);
 }
 const blocked=r=>(x,z)=>!field(x,z).allows([{x,z,r}],[]);
 const heading=Math.atan2(horse.x-player.x,horse.z-player.z);
 const goals=[];
 for(const radius of [1.83,2.07,2.30])for(const off of [0,.54,-.54,1.08,-1.08,1.62,-1.62,2.16,-2.16,2.70,-2.70,Math.PI]){
  const a=heading+off, goal={x:player.x+Math.sin(a)*radius,z:player.z+Math.cos(a)*radius,angle:wrap(a+Math.PI)};
  const samples=footprint(goal);
  if(!field(goal.x,goal.z).allows(samples,[])||samples.some(p=>portals.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<(t.autoRadius??.65)+p.r+.25)))continue;
  if(!dogSegmentClear(player,goal,blocked(.18)))continue;
  goals.push(goal);
 }
 if(!goals.length)return {path:null,space:false};
 const origin={x:horse.x,z:horse.z};
 goals.sort((a,b)=>distance(a,origin)-distance(b,origin)+2*(distance(a,player)-distance(b,player)));
 for(const radius of [1.08,.62]){
  const occupied=blocked(radius);
  for(const goal of goals.slice(0,4)){
   if(dogSegmentClear(origin,goal,occupied))return {path:[goal],space:true};
  }
  for(const goal of goals.slice(0,3)){
   const path=findDogPath(origin,goal,occupied,{step:.55,maxNodes:880});
   if(!path.length)continue;
   const compact=[];let head=origin,i=0;
   while(i<path.length){
    let j=path.length-1;
    while(j>i&&!dogSegmentClear(head,path[j],occupied))j--;
    compact.push(path[j]);head=path[j];i=j+1;
   }
   return {path:compact,space:true};
  }
 }
 return {path:null,space:true};
}

export function createHorseRecall(){
 let path=null,area=null,goal=null,ttl=0,repath=0,speed=0,stationary=0,phase=0;
 return {
  get active(){return !!path},
  start(next,currentArea,player){path=next.slice();area=currentArea;goal={...player};ttl=22;repath=.55;speed=0;stationary=0;phase=0},
  stop(){path=null;speed=0},
  update(dt,h,player,currentArea,fieldAt,footprint,plan){
   if(!path)return null;
   if(area!==currentArea||h.area!==area||ttl<=0){this.stop();return {done:true}}
   if(dt<=0)return {moving:false,phase};
   dt=Math.min(.06,dt);ttl-=dt;repath-=dt;
   const remaining=distance(h,player);
   if(repath<=0&&(distance(goal,player)>.75||stationary>.30)){
    const next=plan();
    repath=stationary>.30?.75:.55;
    if(next.path){path=next.path;goal={...player}}
   }
   while(path.length&&distance(h,path[0])<(path.length===1?.11:.24))path.shift();
   if(!path.length||remaining<1.46){this.stop();return {done:true}}
   const target=path[0],dx=target.x-h.x,dz=target.z-h.z,gap=distance(h,target),last=path.length===1;
   const want=Math.atan2(dx,dz),error=wrap(want-h.angle);
   const field=fieldAt(h.x,h.z);
   const reversing=!field.allows(footprint(h),[])&&Math.abs(error)>1.85;
   const facing=wrap(error+(reversing?Math.PI:0));
   const desired=Math.min(reversing?2.2:6.0,last?Math.max(.5,gap*4.0):6.0)*clamp(Math.cos(facing),0,1);
   speed+=(desired-speed)*(1-Math.exp(-dt*7));
   const length=Math.min(gap,speed*dt,.14),turn=clamp(facing,-dt*6.4,dt*6.4);
   const next=horseStep(h,dx/gap*length,dz/gap*length,turn,footprint,field);
   let moved=0;
   if(next){moved=distance(h,next);Object.assign(h,next);phase+=moved*1.55}
   if(moved>.001)stationary=0;else stationary+=dt;
   if(stationary>3){this.stop();return {done:true,blocked:true}}
   return {moving:moved>.001,stride:clamp(moved/dt/6,0,1),phase};
  }
 };
}
