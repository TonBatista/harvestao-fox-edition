export {HORSE_REIN_BITS} from './animal-visuals.js?v=0.61.10';
import {horseVisual} from './animal-visuals.js?v=0.61.10';
import {createHorsePerformance} from './horse-performance.js?v=0.60.20';
import {makeCartoonLivestock} from './approved-yard-assets/horse-rig.js?v=2';
import {solveHorseCart,readCartPose,cartSamples,cartWorldPose,WAGON_SCALE,HORSE_HITCH,CART_DRAWBAR,CART_AXLE_OFFSET,CART_BODY_WIDTH,CART_BODY_DEPTH,CART_SHAFT,CART_SEAT,CART_WHEEL_RADIUS} from './horse-cart-physics.js?v=0.60.12';
import {horseFootprint} from './horse-movement.js?v=0.60.11';
import * as T from './three.module.js';
import {economyState} from './rural-economy.js?v=0.61.10';
import {terrainHeight} from './valley-terrain.js?v=0.58.8';
export const OWNED_HORSE_SCALE=.70;
export const HORSE_SEAT=Object.freeze({z:-.39,y:1.565,pelvis:.525});
export function saddleDriverPose({x,z,angle},scale,bob=0){
 return {x:x+Math.sin(angle)*HORSE_SEAT.z*scale,z:z+Math.cos(angle)*HORSE_SEAT.z*scale,angle,y:HORSE_SEAT.y*scale-HORSE_SEAT.pelvis+bob};
}
export function horseModel(scale=1){const root=new T.Group(),rig=makeCartoonLivestock('horse'),horse=rig.root,cart=new T.Group(),legs=rig.legs,wheels=[],mats=new Map(),sphere=new T.SphereGeometry(1,12,8),box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12);root.add(horse,cart);horse.scale.multiplyScalar(scale);
 const canela=scale===OWNED_HORSE_SCALE?horseVisual(horse,rig.head):null;
 const perform=createHorsePerformance(),poseFrame={legs:[0,0,0,0]};
 function part(p,g,c,x,y,z,sx,sy,sz){let m=mats.get(c);if(!m){m=new T.MeshStandardMaterial({color:c,roughness:.85});mats.set(c,m)}const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;p.add(o);return o}
 const oval=(p,c,x,y,z,a,b,d)=>part(p,sphere,c,x,y,z,a,b,d),beam=(p,c,x,y,z,w,h,d)=>part(p,box,c,x,y,z,w,h,d);
 if(scale!==1){
  const saddle=new T.Group();saddle.name='sela-do-cavalo';saddle.position.set(0,HORSE_SEAT.y-.074,HORSE_SEAT.z);horse.add(saddle);
  oval(saddle,'#76513b',0,.023,0,.325,.08,.35);
  oval(saddle,'#4b3224',0,.075,-.025,.255,.064,.257);
  oval(saddle,'#906345',0,.115,.17,.18,.065,.087);
  for(const s of [-1,1]){
   const flap=oval(saddle,'#56382b',s*.247,-.052,-.018,.070,.175,.241);flap.rotation.z=s*.28;
  }
 }
 cart.position.z=-(HORSE_HITCH+CART_DRAWBAR-CART_AXLE_OFFSET);cart.scale.setScalar(WAGON_SCALE);beam(cart,'#8f7654',0,.78,0,1.75,.17,2.2);for(let i=0;i<8;i++)beam(cart,i%2?'#af9066':'#b99b70',0,.90,-.93+i*.27,1.75,.06,.24);for(const s of[-1,1]){beam(cart,'#957851',s*.83,1.08,0,.11,.47,2.22);beam(cart,'#b69b70',s*.83,1.35,0,.14,.09,2.3);const shaft=beam(cart,'#a68961',s*CART_SHAFT.x,CART_SHAFT.y,(CART_SHAFT.start+CART_SHAFT.end)/2,.08,.10,CART_SHAFT.end-CART_SHAFT.start);shaft.name='wagon-hitch-shaft';const wheelRig=new T.Group();wheelRig.position.set(s*1.02,.52,-.16);cart.add(wheelRig);const wheel=part(wheelRig,cyl,'#5e5c4a',0,0,0,CART_WHEEL_RADIUS,.16,CART_WHEEL_RADIUS);wheel.rotation.z=Math.PI/2;wheels.push(wheelRig);for(let i=0;i<8;i++){const a=i*Math.PI/4,spoke=beam(wheelRig,'#b69b70',s*.10,Math.cos(a)*.21,Math.sin(a)*.21,.04,.46,.045);spoke.rotation.x=-a}}beam(cart,'#785d45',0,.52,-.16,2.25,.12,.12);beam(cart,'#79644f',0,1.17,.52,1.36,.15,.47);beam(cart,'#ac9069',0,1.47,.29,1.36,.45,.08);
 return {root,horse,canela,head:rig.head,cart,wheels,animate(distance,time=0,gait=null,motion={},dt=0){const style=perform(dt,motion,poseFrame);const stagedWalk=gait?.moving&&gait.walking,running=gait?.moving&&!stagedWalk,phase=running?gait.phase*2.85:stagedWalk?gait.phase*2.85:time*8;for(let i=0;i<legs.length;i++)legs[i].rotation.x=Math.sin(phase+(running?[0,.48,2.4,2.88][i]:(i%2)*Math.PI+(i>1?Math.PI:0)))*(running?.36+gait.stride*.27:stagedWalk?.19+.15*(gait.stride||0):Math.min(.55,distance*10));const walking=distance>0;
 for(let i=0;i<legs.length;i++)legs[i].rotation.x=legs[i].rotation.x*(1-style.weight)+style.legs[i];
 horse.rotation.x=style.pitch;
 const pivot=scale*.86;
 horse.position.z=-Math.sin(style.pitch)*pivot;
 rig.head.rotation.x=.038*Math.sin(time*1.65)+Math.sin(time*8-.65)*(walking?.056*(1-style.weight):0)+style.head-.028*Math.pow(Math.max(0,Math.sin(time*.77)),6);
 rig.head.rotation.y=.066*Math.sin(time*.89)+.016*Math.sin(time*2.21);
 rig.head.rotation.z=.020*Math.sin(time*1.36);
 if(rig.tail){const flick=Math.pow(Math.max(0,Math.sin(time*1.55)),4);rig.tail.rotation.y=.095*Math.sin(time*2.75)+.21*flick*Math.cos(time*6.8);rig.tail.rotation.x=style.tail+.055*Math.sin(time*1.88)+(walking?.075*Math.sin(time*7.4):0);rig.tail.rotation.z=.16*Math.sin(time*3.2+.56)+.17*flick;}const legacy=distance?Math.abs(Math.sin(phase))*(running?.055:.035)*scale:0;
 if(root.visible)canela?.update(dt,time,gait,motion,style);
 horse.position.y=legacy*(1-style.weight)+style.bob*scale+pivot*(1-Math.cos(style.pitch))+(Number.isFinite(motion.height)?Math.max(0,motion.height):0);for(const w of wheels)w.rotation.x+=distance/(CART_WHEEL_RADIUS*WAGON_SCALE)}};
}
const attached=h=>h.cart===true&&h.cartAttached===true&&h.owned;
const savedPose=h=>[h.cartPose?.x,h.cartPose?.z,h.cartPose?.angle].every(Number.isFinite);
const horseSamples=h=>horseFootprint(h,OWNED_HORSE_SCALE);
export function createHorseCart(scene,state,allowsStep){
 const art=horseModel(OWNED_HORSE_SCALE);art.root.name='owned-horse-cart';art.horse.name='owned-horse-model';art.cart.name='owned-horse-wagon';
 scene.add(art.root,art.cart);
 let wheelPhase=0,cartTravel=0,wait=1.8,destination=null,stepClock=0;
 // Use the same footprint and solid geometry as riding. Bound collision work to 20 Hz.
 function wander(h,dt){
  if(!allowsStep||Math.hypot(state.player.x-h.x,state.player.z-h.z)<2.75){wait=1;destination=null;stepClock=0;return false}
  if(wait>0){wait-=dt;return false}
  if(!destination){const direction=Math.random()*Math.PI*2,range=3+Math.random()*6;
   destination={x:Math.max(-19,Math.min(23,h.x+Math.sin(direction)*range)),z:Math.max(-23,Math.min(23,h.z+Math.cos(direction)*range))};}
  stepClock+=Math.min(dt,.10);if(stepClock<.05)return true;
  const step=Math.min(.10,stepClock);stepClock=0;
  const dx=destination.x-h.x,dz=destination.z-h.z,want=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(want-h.angle),Math.cos(want-h.angle));
  const angle=h.angle+Math.max(-step*2.8,Math.min(step*2.8,diff)),stride=step*.95*Math.max(.05,Math.cos(diff));
  const next={angle,x:h.x+Math.sin(angle)*stride,z:h.z+Math.cos(angle)*stride};
  if(Math.hypot(dx,dz)<.26||!allowsStep(h,next)){destination=null;wait=1.2+Math.random()*2.5;return false}
  Object.assign(h,next);return true;
 }
 const horseState=()=>economyState(state).horse;
 const parked=h=>readCartPose(h,false);
 const parkArea=h=>h.cartArea||h.area;
 function pose(h,position=h){
  if(!attached(h))return parked(h);
  if(parkArea(h)!==h.area||!savedPose(h))return solveHorseCart(position,{},true);
  const current=readCartPose(h,true);
  return position===h?current:solveHorseCart(position,current);
 }
 function savePose(h,p){h.cartPose={x:p.x,z:p.z,angle:p.angle,compact:true};h.cartArea=h.area}
 function colliders(area){
  const h=horseState(),p=pose(h),result=[];
  if(h.owned&&h.area===area)result.push({x:h.x+Math.sin(h.angle)*.5*OWNED_HORSE_SCALE,z:h.z+Math.cos(h.angle)*.5*OWNED_HORSE_SCALE,w:.92*OWNED_HORSE_SCALE,d:2.28*OWNED_HORSE_SCALE,angle:h.angle});
  if(h.cart&&(attached(h)?h.area:parkArea(h))===area)result.push({x:p.rootX,z:p.rootZ,w:CART_BODY_WIDTH*WAGON_SCALE,d:CART_BODY_DEPTH*WAGON_SCALE,angle:p.angle,kind:'horse-cart'});
  return result;
 }
 return {
  ...art,
  get attached(){return attached(horseState())},
  parkForRecall(h){
   if(attached(h)){savePose(h,pose(h));h.cartAttached=false;}
   else if(h.cart&&!savedPose(h))savePose(h,parked(h));
   destination=null;stepClock=0;wait=6;
  },
  colliders,
  update(dt,area,mounted,moving,time,persist=true,recall=null,motion={}){
   const h=horseState();
   if(h.cart&&!savedPose(h)&&persist)savePose(h,solveHorseCart(h,{},true));
   else if(persist&&h.cart&&h.cartPose.compact!==true&&(!attached(h)||parkArea(h)===h.area)){
    const p=readCartPose(h,attached(h));
    h.cartPose={x:p.x,z:p.z,angle:p.angle,compact:true};
   }
   const roaming=!recall&&dt>0&&persist&&area==='farm'&&h.area==='farm'&&h.owned&&!mounted&&!attached(h);
   if(roaming)moving=wander(h,dt);else {destination=null;stepClock=0}
   const p=pose(h),cartArea=attached(h)?h.area:parkArea(h);
   art.root.visible=h.owned&&area===h.area;
   art.cart.visible=h.cart&&area===cartArea;
   art.root.position.set(h.x,terrainHeight(h.area,h.x,h.z),h.z);
   art.root.rotation.y=h.angle;
   if(persist&&attached(h)&&(!savedPose(h)||parkArea(h)!==h.area))savePose(h,p);
   if(art.cart.visible){
    art.cart.position.set(p.rootX,terrainHeight(cartArea,p.rootX,p.rootZ),p.rootZ);
    art.cart.rotation.y=p.angle;
   }
   art.animate(recall?.moving?.075:moving?.065:0,time,recall,{...motion,mounted,moving},dt);
   wheelPhase+=cartTravel;
   cartTravel=0;
   for(const wheel of art.wheels)wheel.rotation.x=wheelPhase/(CART_WHEEL_RADIUS*WAGON_SCALE);
  },
  samples(h,position=h){
   const points=horseSamples(position);
   if(attached(h))points.push(...cartSamples(pose(h,position)));
   return points;
  },
  commit(h,position){
   if(attached(h)){
    const p=pose(h,position);
    savePose(h,p);
    cartTravel+=p.wheelTravel||0;
   }
   Object.assign(h,position);
  },
  toggle(area,mounted,canAttach){
   const h=horseState(),player=state.player,p=pose(h);
   if(!h.owned||!h.cart||h.area!==area)return {changed:false,message:'O cavalo e a carroça precisam estar neste cenário.'};
   if(!mounted&&Math.hypot(player.x-h.x,player.z-h.z)>3&&Math.hypot(player.x-p.rootX,player.z-p.rootZ)>2.8)return {changed:false,message:'Aproxime-se do cavalo.'};
   if(attached(h)){
    savePose(h,p);
    h.cartAttached=false;
    return {changed:true,message:'Carroça estacionada. Agora você pode andar só com o cavalo.'};
   }
   if(parkArea(h)!==area||Math.hypot(p.rootX-h.x,p.rootZ-h.z)>8)return {changed:false,message:'Traga o cavalo mais perto da carroça (até oito passos).'};
   // Align the empty cart to the horse automatically; never require pixel-perfect parking.
   let next=null;
   for(const turn of [0,.20,-.20,.40,-.40,.60,-.60]){
    const candidate=solveHorseCart(h,{},true),angle=h.angle+turn;
    const dx=candidate.x-h.x,dz=candidate.z-h.z,cs=Math.cos(turn),sn=Math.sin(turn);
    const aligned=cartWorldPose({x:h.x+dx*cs+dz*sn,z:h.z-dx*sn+dz*cs,angle});
    if(canAttach(cartSamples(aligned),[])){next=aligned;break}
   }
   if(!next)return {changed:false,message:'Deixe um espaço livre atrás do cavalo para encaixar a carroça.'};
   savePose(h,next);
   h.cartAttached=true;
   return {changed:true,message:'Carroça acoplada.'};
  },
  get driverPose(){
   const h=horseState(),p=pose(h);
   return attached(h)?{x:p.rootX+Math.sin(p.angle)*CART_SEAT.z*WAGON_SCALE,z:p.rootZ+Math.cos(p.angle)*CART_SEAT.z*WAGON_SCALE,angle:p.angle,y:CART_SEAT.y}:
    (()=>{const pitch=art.horse.rotation.x,cs=Math.cos(pitch),sn=Math.sin(pitch),y=HORSE_SEAT.y*OWNED_HORSE_SCALE,z=HORSE_SEAT.z*OWNED_HORSE_SCALE;
   const along=art.horse.position.z+y*sn+z*cs;
   return {x:h.x+Math.sin(h.angle)*along,z:h.z+Math.cos(h.angle)*along,angle:h.angle,y:art.horse.position.y+y*cs-z*sn-HORSE_SEAT.pelvis,pitch};
  })();
  },
  point(area){
   const h=horseState();
   if(!h.owned||h.area!==area)return null;
   const p=pose(h),player=state.player,horseDistance=Math.hypot(player.x-h.x,player.z-h.z),cartDistance=Math.hypot(player.x-p.rootX,player.z-p.rootZ);
   if(h.cart&&parkArea(h)===area&&cartDistance<2.8&&cartDistance<horseDistance)return {type:'horseCart',x:p.rootX,z:p.rootZ,radius:2.8,label:'Carroça · acoplar ou desacoplar',data:{}};
   return {type:'horse',x:h.x,z:h.z,radius:2.4,label:'Cavalo · montar ou escovar',data:{}};
  }
 };
}
