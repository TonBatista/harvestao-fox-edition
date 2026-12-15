import * as T from './three.module.js';
import {dogSegmentClear,findDogPath} from './companion-dog.js?v=0.58.8';
import {horseStep} from './horse-movement.js?v=0.60.11';
import {collisionField} from './vehicle-collisions.js';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
const at=(p,x,z)=>({x:p.x+Math.cos(p.angle)*x+Math.sin(p.angle)*z,z:p.z-Math.sin(p.angle)*x+Math.cos(p.angle)*z});
const waterReady=p=>[p?.x,p?.z,p?.angle].every(Number.isFinite);
const signature=p=>[p.x,p.z,p.angle].join('/');
export function horseDrinkingField(base,water){
 // Only the muzzle can reach above the rim. The belly, chest, rump and
 // every point near all other obstacles still use normal swept collision.
 const curb=collisionField([{...water,w:1.62,d:.82}],[-Infinity,Infinity,-Infinity,Infinity]);
 const solid=p=>p.length===5?p.slice(0,3):p;
 return {allows(after,before=[],opts){return base.allows(after,before,opts)&&curb.allows(solid(after),solid(before),opts);},
  slide(points,dx,dz){const a=base.slide(points,dx,dz);return curb.slide(solid(points),a[0],a[1]);}};
}
export function planHorseDrink(h,water,fieldAt,footprint){
 if(!waterReady(water))return null;
 const fields=new Map(),field=(x,z)=>{
  const a=Math.floor(x/2),b=Math.floor(z/2),key=a+','+b;
  if(!fields.has(key))fields.set(key,horseDrinkingField(fieldAt(a*2+1,b*2+1),water));
  return fields.get(key);
 };
 const options=[];
 for(const side of [-1,1])for(const x of [0,-.26,.26]){
  const angle=wrap(water.angle+(side>0?Math.PI:0)),goal={...at(water,x,side*1.10),angle};
  const pre={...at(water,x,side*2.03),angle};
  if(field(goal.x,goal.z).allows(footprint(goal),[])&&field(pre.x,pre.z).allows(footprint(pre),[]))
   options.push({goal,pre,muzzle:at(water,x,side*.15)});
 }
 options.sort((a,b)=>gap(a.pre,h)+gap(a.goal,h)*.24-gap(b.pre,h)-gap(b.goal,h)*.24);
 for(const o of options.slice(0,4)){
  for(const r of [.76,.54]){
   const occupied=(x,z)=>!field(x,z).allows([{x,z,r}],[]);
   if(!dogSegmentClear(o.pre,o.goal,(x,z)=>!field(x,z).allows(footprint({x,z,angle:o.goal.angle}),[])))continue;
   if(gap(h,o.goal)<.37&&Math.abs(wrap(h.angle-o.goal.angle))<.60&&dogSegmentClear(h,o.goal,occupied))
    return {...o,path:[o.goal]};
   const raw=findDogPath(h,o.pre,occupied,{step:.48,maxNodes:560});
   if(!raw.length)continue;
   const path=[];let prev=h;
   for(let i=0;i<raw.length;){let j=raw.length-1;while(j>i&&!dogSegmentClear(prev,raw[j],occupied))j--;
    path.push(raw[j]);prev=raw[j];i=j+1;
   }
   return {...o,path:[...path,o.goal]};
  }
 }
 return null;
}
export function createHorseDrink({random=Math.random,initialDelay=7+random()*8}={}){
 let wait=initialDelay,route=null,waterId='',stage='idle',stageTime=0,span=0,stall=0,ttl=0,phase=0;
 const delay=()=>46+random()*48;
 function stop(cooldown=10){route=null;waterId='';stage='idle';stageTime=0;wait=Math.max(wait,cooldown);stall=0;}
 function update(dt,h,{water,fieldAt,footprint,player,eligible=true}={}){
  if(!eligible||!waterReady(water)){if(stage!=='idle')stop();return null;}
  if(stage!=='idle'&&signature(water)!==waterId){stop(1.5);return null;}
  dt=clamp(Number(dt)||0,0,.08);
  if(stage==='idle'){
   wait-=dt;if(wait>0||dt<=0)return null;
   route=planHorseDrink(h,water,fieldAt,footprint);
   if(!route){stop(9+random()*6);return null;}
   waterId=signature(water);stage='walk';stall=0;ttl=34;phase=0;
  }
  if(stage==='walk'||stage==='align'){
   if(dt<=0)return {stage,moving:false,phase};
   ttl-=dt;
   if(ttl<=0){stop(10);return null;}
   const field=horseDrinkingField(fieldAt(h.x,h.z),water);
   while(route.path.length&&(stage==='align'||gap(h,route.path[0])<(route.path.length===1?.035:.16)))route.path.shift();
   if(!route.path.length)stage='align';
   const target=route.path[0],d=target?gap(h,target):0;
   const want=d>1e-5?Math.atan2(target.x-h.x,target.z-h.z):route.goal.angle;
   const error=wrap(want-h.angle);
   if(stage==='align'&&Math.abs(error)<.055){
    stage='lower';stageTime=0;span=.80;
    return {stage,moving:false,lower:0,muzzle:route.muzzle,phase};
   }
   const turn=clamp(error,-dt*3.9,dt*3.9);
   const speed=d?Math.min(1.1,Math.max(.16,d*4.7))*Math.max(0,Math.cos(error)):0;
   const step=player&&gap(h,player)<1.02?0:Math.min(d,dt*speed);
   const next=horseStep(h,step&&d?(target.x-h.x)/d*step:0,step&&d?(target.z-h.z)/d*step:0,turn,footprint,field);
   const moved=next?gap(h,next):0,rotated=next?Math.abs(wrap(next.angle-h.angle)):0;
   if(next){Object.assign(h,next);phase+=moved*1.95;}
   stall=moved>.0005||rotated>.005?0:stall+dt;
   if(stall>2.5){stop(9);return null;}
   return {stage,moving:moved>.0005,walking:true,stride:clamp(moved/dt/1.1,0,1),phase};
  }
  // The animal plants its feet, dips gently, sips twice per second, and
  // raises its head again before returning to the normal wandering loop.
  stageTime+=dt;
  if(stageTime>=span){
   stageTime=0;
   if(stage==='lower'){stage='sip';span=2.5+random()*2.0;}
   else if(stage==='sip'){stage='raise';span=.78;}
   else {stop(delay());return null;}
  }
  const lower=stage==='lower'?smooth(stageTime/span):stage==='raise'?1-smooth(stageTime/span):1;
  const sip=stage==='sip'?Math.sin(stageTime*Math.PI*3.8):0;
  return {stage,moving:false,lower,sip,muzzle:route.muzzle,time:stageTime,phase};
 }
 return {update,stop,get stage(){return stage;}};
}
export function createHorseDrinkVisual(scene,head){
 const rest=head.position.clone(),ring=new T.RingGeometry(.75,1,24);
 ring.rotateX(-Math.PI/2);
 const ripple=Array.from({length:2},()=>{const m=new T.Mesh(ring,new T.MeshBasicMaterial({color:'#b0d6d1',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.castShadow=false;m.receiveShadow=false;scene.add(m);return m;});
 function update(sample,height=0){
  head.position.copy(rest);
  const lower=sample?.lower||0,wave=sample?.sip||0;
  if(lower>0){
   head.rotation.x=head.rotation.x*(1-lower)+(.87+.026*wave)*lower;
   head.rotation.y*=1-lower*.93;
   head.rotation.z=head.rotation.z*(1-lower)+.013*wave*lower;
   head.position.y-=lower*(.27+.018*wave);
   head.position.z+=lower*(.24+.009*wave);
  }
  ripple.forEach((m,i)=>{
   m.visible=sample?.stage==='sip'&&!!sample.muzzle;
   if(!m.visible)return;
   const wave=((sample.time||0)*1.42+i*.5)%1;
   m.position.set(sample.muzzle.x,height+.391+i*.001,sample.muzzle.z);
   m.scale.setScalar(.025+wave*.127);m.material.opacity=.31*Math.sin(Math.PI*wave)*(1-wave*.6);
  });
 }
 return {update};
}
