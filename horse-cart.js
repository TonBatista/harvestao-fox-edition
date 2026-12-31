export {HORSE_REIN_BITS} from './animal-visuals.js?v=0.61.24';
import {horseAppearance,PONY_HEIGHT} from './horse-appearance.js?v=0.61.24';
import {horseVisual} from './animal-visuals.js?v=0.61.24';
import {createHorsePerformance} from './horse-performance.js?v=0.60.20';
import {makeCartoonLivestock} from './approved-yard-assets/horse-rig.js?v=2';
import {solveHorseCart,readCartPose,cartSamples,cartWorldPose,WAGON_SCALE,HORSE_HITCH,CART_DRAWBAR,CART_AXLE_OFFSET,CART_BODY_WIDTH,CART_BODY_DEPTH,CART_SHAFT,CART_SEAT,CART_WHEEL_RADIUS} from './horse-cart-physics.js?v=0.60.12';
import {horseFootprint} from './horse-movement.js?v=0.60.11';
import * as T from './three.module.js';
import {dressSaddle} from './saddle-art.js?v=0.61.24';
import {dressHorseWagon} from './relic-cart-art.js?v=0.61.20';
import {economyState} from './rural-economy.js?v=0.61.24';
import {terrainHeight} from './valley-terrain.js?v=0.58.8';
export const OWNED_HORSE_SCALE=.70;
export const HORSE_SEAT=Object.freeze({z:-.39,y:1.565,pelvis:.525});
export function saddleDriverPose({x,z,angle},scale,bob=0){
 return {x:x+Math.sin(angle)*HORSE_SEAT.z*scale,z:z+Math.cos(angle)*HORSE_SEAT.z*scale,angle,y:HORSE_SEAT.y*scale-HORSE_SEAT.pelvis+bob};
}
export function horseModel(scale=1,appearance=()=>null,equipment=true){const root=new T.Group(),rig=makeCartoonLivestock('horse'),horse=rig.root,cart=new T.Group(),legs=rig.legs,wheels=[];root.add(horse,cart);horse.scale.setScalar(scale);
 const canela=horseVisual(horse,rig.head,undefined,appearance,equipment&&scale!==1);
 const perform=createHorsePerformance(),poseFrame={legs:[0,0,0,0]};
 if(equipment&&scale!==1)dressSaddle(horse,HORSE_SEAT);
 cart.position.z=-(HORSE_HITCH+CART_DRAWBAR-CART_AXLE_OFFSET);cart.scale.setScalar(WAGON_SCALE);if(equipment)wheels.push(...dressHorseWagon(cart,CART_SHAFT,CART_WHEEL_RADIUS));
 return {root,horse,canela,head:rig.head,cart,wheels,animate(distance,time=0,gait=null,motion={},dt=0){const height=horseAppearance(appearance()).body==='ponei'?PONY_HEIGHT:1;horse.scale.y=scale*height;const style=perform(dt,motion,poseFrame);const stagedWalk=gait?.moving&&gait.walking,running=gait?.moving&&!stagedWalk,phase=running?gait.phase*2.85:stagedWalk?gait.phase*2.85:time*8;for(let i=0;i<legs.length;i++)legs[i].rotation.x=Math.sin(phase+(running?[0,.48,2.4,2.88][i]:(i%2)*Math.PI+(i>1?Math.PI:0)))*(running?.36+gait.stride*.27:stagedWalk?.19+.15*(gait.stride||0):Math.min(.55,distance*10));const walking=distance>0;
 for(let i=0;i<legs.length;i++)legs[i].rotation.x=legs[i].rotation.x*(1-style.weight)+style.legs[i];
 const live=canela.model?.userData.canela04;
 horse.rotation.x=live?(motion.slope||0)+style.pitch*style.air:style.pitch;
 horse.rotation.z=live?(motion.bank||0):0;
 const pivot=horse.scale.y*.86;
 horse.position.z=-Math.sin(horse.rotation.x)*pivot;
 rig.head.rotation.x=.038*Math.sin(time*1.65)+Math.sin(time*8-.65)*(walking?.056*(1-style.weight):0)+style.head-.028*Math.pow(Math.max(0,Math.sin(time*.77)),6);
 rig.head.rotation.y=.066*Math.sin(time*.89)+.016*Math.sin(time*2.21);
 rig.head.rotation.z=.020*Math.sin(time*1.36);
 if(rig.tail){const flick=Math.pow(Math.max(0,Math.sin(time*1.55)),4);rig.tail.rotation.y=.095*Math.sin(time*2.75)+.21*flick*Math.cos(time*6.8);rig.tail.rotation.x=style.tail+.055*Math.sin(time*1.88)+(walking?.075*Math.sin(time*7.4):0);rig.tail.rotation.z=.16*Math.sin(time*3.2+.56)+.17*flick;}const legacy=distance?Math.abs(Math.sin(phase))*(running?.055:.035)*scale:0;
 if(root.visible)canela?.update(dt,time,gait,motion,style);
 horse.position.y=live?pivot*Math.sin(horse.rotation.x)**2/Math.max(.9,Math.cos(horse.rotation.x))+(motion.height||0):legacy*(1-style.weight)+style.bob*horse.scale.y+pivot*(1-Math.cos(style.pitch))+(Number.isFinite(motion.height)?Math.max(0,motion.height):0);for(const w of wheels)w.rotation.x+=distance/(CART_WHEEL_RADIUS*WAGON_SCALE)}};
}
const attached=h=>h.cart===true&&h.cartAttached===true&&h.owned;
const savedPose=h=>[h.cartPose?.x,h.cartPose?.z,h.cartPose?.angle].every(Number.isFinite);
const horseSamples=h=>horseFootprint(h,OWNED_HORSE_SCALE);
export function createHorseCart(scene,state,allowsStep){
 const art=horseModel(OWNED_HORSE_SCALE,()=>economyState(state).horse.appearance);art.root.name='owned-horse-cart';art.horse.name='owned-horse-model';art.cart.name='owned-horse-wagon';
 scene.add(art.root,art.cart);
 let previousArea=null;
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
   const traveled=Math.hypot(h.x-art.root.position.x,h.z-art.root.position.z);
   motion.travel=previousArea===area&&traveled<12*dt?traveled:0;
   motion.scale=art.horse.scale.y;
   previousArea=art.root.visible?area:null;
   art.root.position.set(h.x,terrainHeight(h.area,h.x,h.z),h.z);
   art.root.rotation.y=h.angle;
   if(persist&&attached(h)&&(!savedPose(h)||parkArea(h)!==h.area))savePose(h,p);
   if(art.cart.visible){
    art.cart.position.set(p.rootX,terrainHeight(cartArea,p.rootX,p.rootZ),p.rootZ);
    art.cart.rotation.y=p.angle;
   }
   if(art.root.visible&&art.canela.model?.userData.canela04){
    const sy=Math.sin(h.angle),cy=Math.cos(h.angle);
    const grade=(x,z)=>Math.atan2(terrainHeight(h.area,h.x+x,h.z+z)-terrainHeight(h.area,h.x-x,h.z-z),.94);
    const k=1-Math.exp(-dt*10);
    motion.slope=art.horse.rotation.x+(T.MathUtils.clamp(-grade(.47*sy,.47*cy),-.26,.26)-art.horse.rotation.x)*k;
    motion.bank=art.horse.rotation.z+(T.MathUtils.clamp(grade(.47*cy,-.47*sy),-.18,.18)-art.horse.rotation.z)*k;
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
    (()=>{const pitch=art.horse.rotation.x,cs=Math.cos(pitch),sn=Math.sin(pitch),live=art.canela.model?.userData.canela04,y=(live?1.48+(art.canela.model.userData.seatLift||0):HORSE_SEAT.y)*art.horse.scale.y,z=(live?-.36:HORSE_SEAT.z)*OWNED_HORSE_SCALE;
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
