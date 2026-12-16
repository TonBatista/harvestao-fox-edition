import {instantiate} from './resident-models.js?v=0.60.25';
import {pilotColors,PILOT_IDS} from '../personagens/interaction-pilot.mjs?v=0.60.25';
export {PILOT_IDS};
const active=new Set();
let looks={};
export function refreshPilotDyes(profile){
 looks=profile?.residentLooks??{};
 for(const pair of active)pair.visual?.applyColors(pilotColors(pair.id,looks[pair.id]));
}
export function bindPilot(k,id,anchor,state,{patrol=false,activity=null,withoutFishingGear=false}={}){
 if(!PILOT_IDS.includes(id)||anchor.userData.residentModelBound)return;
 anchor.userData.residentModelBound=true;
 let dead=false,shown=null,lastX=anchor.position.x,lastZ=anchor.position.z,phase=0;
 const pair={id,visual:null};active.add(pair);
 const fallback=anchor.children.slice();
 const homeX=lastX,homeZ=lastZ;
 anchor.userData.seasonalExclude=true;
 k.onDispose(()=>{dead=true;active.delete(pair);shown?.dispose();});
 instantiate(id,pilotColors(id,looks[id]),{withoutFishingGear}).then(v=>{
  if(dead){v.dispose();return;}
  shown=pair.visual=v;v.applyColors(pilotColors(id,looks[id]));anchor.add(v.root);
  for(const part of fallback)part.visible=false;
  k.pilotChanged?.();
 }).catch(e=>console.warn('Visual do morador indisponível: '+id,e));
 k.animate((dt,time)=>{
  if(patrol && dt>0){
   phase+=dt;
   const t=phase*.68,offset=Math.sin(t)*.49,fore=Math.sin(t*2)*.12;
   anchor.position.set(homeX+offset,0,homeZ+fore);
   const talk=k.interactions.find(x=>x.data?.pilotId===id);
   if(talk){talk.x=anchor.position.x;talk.z=anchor.position.z;}
   const collider=k.colliders.find(x=>x.npcId===id&&x.pilot===true);
   if(collider){collider.x=anchor.position.x;collider.z=anchor.position.z;}
   const step=Math.hypot(anchor.position.x-lastX,anchor.position.z-lastZ);
   if(step>1e-3)anchor.rotation.y=Math.atan2(anchor.position.x-lastX,anchor.position.z-lastZ);
  }
  const speed=dt>0?Math.hypot(anchor.position.x-lastX,anchor.position.z-lastZ)/dt:0;
  lastX=anchor.position.x;lastZ=anchor.position.z;
  if(shown)shown.update(dt,Math.min(speed*1.65,1.45),0,activity==='roda'?{time,role:'auto'}:null);
 });
}
