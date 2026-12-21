import {colliderContains} from './scene-collisions.js?v=0.47';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const random=(a,b)=>a+(b-a)*Math.random();
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const difference=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

// Only opted-in rooms call this. Marks are on the floor, in front of the furniture.
// Routes, timers and claims belong to this visit, never to the save or shared GLB.
export function household(k,state,marks,aisle){
 const waypoints=aisle.map(([x,z])=>({x,z}));
 const claims=new Map(),sofa=marks.find(mark=>mark.seat);
 k.household=(anchor,id)=>{
  // The two resident builders register their own talk point and circle immediately
  // before binding the rig. Keep those exact references for proximity and picking.
  const body=k.colliders.at(-1),talk=k.interactions.at(-1);
  if(!body?.r||distance(anchor.position,body)>.01||talk?.type!=='talk')return null;
  const pose={home:true,speed:0,work:0,seated:0,clock:random(0,5),hand:Math.random()<.5?1:-1};
  const pace=random(.89,1.21);
  let nextBreak=random(8,28),stride=0;
  const recent=[];
  let goal=null,last=null,phase='pause',age=0,duration=random(.55,2.25),blocked=0;
  let x=body.x,z=body.z,yaw=random(-.4,.6);
  function enter(next,seconds=0){
   phase=next;age=blocked=0;duration=seconds;
  }
  function rest(){
   if(goal){
    claims.delete(goal);
    if(Number.isFinite(goal.yaw)){
     recent.unshift(goal);
     if(recent.length>2)recent.pop();
    }
    last=goal;goal=null;
   }
   enter('pause',random(1.2,3.45));
  }
  function safe(px,pz,seat=null){
   if(Math.abs(px)>5.35||pz< -4.28||pz>3.94||(Math.abs(px)<1.4&&pz>2.72))return false;
   const p=state.player;
   if(p&&Math.hypot(p.x-px,p.z-pz)<Math.min(.79,distance(p,body)))return false;
   for(const c of k.colliders){
    if(c!==body&&c!==seat&&colliderContains(c,px,pz,c.r ? .44 : .36))return false;
   }
   for(const [mark,owner] of claims){
    if(owner!==id&&Math.hypot(mark.x-px,mark.z-pz)<.78)return false;
   }
   return true;
  }
  // Short, straight, pre-checked segments only. Check the next step again for
  // other actors and the visitor. If blocked, stop and pick a new route later.
  function clear(to,seat=null){
   const n=Math.ceil(distance(body,to)/.075);
   for(let i=1;i<=n;i++){
    if(!safe(x+(to.x-x)*i/n,z+(to.z-z)*i/n,seat))return false;
   }
   return true;
  }
  // Across the room, pick a visible waypoint closer to the desired station.
  // Stop for a natural pause there and reassess traffic before proceeding.
  function toward(mark){
   if(!mark||claims.has(mark)||!safe(mark.x,mark.z))return;
   let best,remaining=distance(body,mark);
   if(remaining<4.85&&clear(mark))return mark;
   for(const point of waypoints){
    const d=distance(point,mark);
    if(d+.05<remaining&&distance(body,point)<4.85&&clear(point)){
     remaining=d;best=point;
    }
   }
   return best;
  }
  function choose(){
   let dest=nextBreak<=0?toward(sofa):null;
   if(!dest&&Math.random()<.84){
    const options=marks.filter(m=>m!==last&&!claims.has(m)&&distance(body,m)>.65&&
     (m.seat?nextBreak<16:id!=='nico'||m.low));
    let priority=-Infinity;
    for(const mark of options){
     const score=Math.random()-(recent.includes(mark) ? .82 : 0);
     if(score<=priority)continue;
     const step=toward(mark);
     if(step){dest=step;priority=score}
    }
   }
   if(!dest){
    for(let n=0;n<10;n++){
     const angle=random(-Math.PI,Math.PI),r=random(1.05,2.65);
     const q={x:x+Math.sin(angle)*r,z:z+Math.cos(angle)*r};
     if(clear(q)){dest=q;break}
    }
   }
   if(!dest){rest();return}
   goal=dest;
   claims.set(goal,id);
   enter('virar');
  }
  function turn(target,dt){
   const delta=difference(yaw,target),step=dt*3.8;
   yaw+=Math.max(-step,Math.min(step,delta));
   return Math.abs(delta)<=step;
  }
  function advance(dt){
   age+=dt;pose.clock+=dt;nextBreak-=dt;
   const p=state.player;
   if(phase==='pause'){
    if(p&&distance(p,body)<1.55)turn(facing(body,p),dt);
    if(age>=duration)choose();
   }else if(phase==='virar'){
    if(turn(facing(body,goal),dt))enter('andar');
   }else if(phase==='andar'){
    const d=distance(body,goal);
    const travel=Math.min(d,pace*dt),a=travel/Math.max(d,1e-6);
    const nx=x+(goal.x-x)*a,nz=z+(goal.z-z)*a;
    if(!safe(nx,nz)){
     blocked+=dt;
     if(blocked>.52)rest();
     return;
    }
    blocked=0;x=nx;z=nz;
    pose.speed=pace*1.44;
    if(d<=travel+.001){
     if(Number.isFinite(goal.yaw))enter('alinhar');
     else rest();
    }
   }else if(phase==='alinhar'){
    if(turn(goal.yaw,dt)){
     if(goal.seat)enter('sentar',.94);
     else {
      pose.height=id==='nico'&&goal.low?goal.low:goal.height;
      pose.hand=goal.hand??(Math.random()<.5?1:-1);
      enter('ocupar',random(2.3,4.8));
     }
    }
   }else if(phase==='ocupar'){
    pose.work=smooth(age/.56)*smooth((duration-age)/.56);
    if(age>=duration)rest();
   }else if(phase==='sentar'||phase==='levantar'){
    const down=phase==='sentar',s=smooth(down?age/duration:1-age/duration);
    // Only this approach may overlap the sofa. The approach remains reserved.
    const seatX=goal.sitX+(id==='nico' ? .043 : 0);
    const nx=goal.x+(seatX-goal.x)*s;
    if(!safe(nx,z,goal.seat)){age-=dt;return}
    x=nx;pose.seated=s;
    if(age>=duration){
     if(down)enter('sentado',random(4.8,8.6));
     else {nextBreak=random(30,52);rest()}
    }
   }else if(phase==='sentado'&&age>=duration&&clear(goal,goal.seat)){
    enter('levantar',.88);
   }
  }
  return dt=>{
   if(dt>0){
    pose.speed=0;
    advance(Math.min(dt,.06));
    stride+=(pose.speed-stride)*Math.min(1,dt*12);
    pose.speed=stride;
   }
   body.x=talk.x=x;body.z=talk.z=z;
   anchor.position.set(x,.03,z);anchor.rotation.y=yaw;
   anchor.userData.homeAction=phase;
   return pose;
  };
 };
}
