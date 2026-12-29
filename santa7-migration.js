import {districts,locate} from './v5-layout.js';
import {survey,yaw} from './town-survey.js';
export const northDoors={
 caio:{x:-14.5,z:-15.2,name:'Caio'},tome:{x:14,z:-15.5,name:'Tomé'}
};
export function northExit(home){return [home.x,home.z+3.19]}
export function prepareSanta7(data,storage,key){
 const actors={tractor:data.tractor,pickup:data.pickup,horse:data.gathered?.['rural-economy']?.horse};
 if(data.santa7===3)return;
 const surveyed=data.townSurvey===1;
 const backup=key+(data.santa7===1?'-before-v7-coast':'-before-santa7');
 if(storage.getItem(backup)===null){
  const snapshot=JSON.stringify(data);
  storage.setItem(backup,snapshot);
  if(storage.getItem(backup)!==snapshot)throw Error('Falha ao conferir cópia da fazenda');
 }
 const home=Object.hasOwn(northDoors,data.residentHome)&&northDoors[data.residentHome];
 if(home&&data.region==='residentHome'){
  data.residentHomeArea='lake';
  data.residentHomeDoor=northExit(home);
 }
 // Local coordinates travel with each district. Old trail positions now
 // inside another district must switch frames, including parked equipment.
 function relocate(p,area,field){
  if(area!=='valleyTrail'||!Number.isFinite(p?.x)||!Number.isFinite(p.z))return;
  p.x=Math.max(-136,p.x);
  const zone=locate(p.x,p.z);
  if(zone==='valleyTrail')return;
  p.x-=districts[zone][0];p.z-=districts[zone][1];p[field]=zone;
 }
 if(data.region==='valleyTrail'){
  const pos={x:data.player?.x,z:data.player?.z};
  relocate(pos,data.region,'area');
  if(pos.area)data.region=pos.area;
  if(data.player)Object.assign(data.player,{x:pos.x,z:pos.z});
 }
 const tow=data.tractor;
 // Both halves of a hitched rig share the tractor's frame, even
 // when the rear axle straddles a district boundary.
 const attached=tow?.trailer&&tow.area==='valleyTrail'&&Number.isFinite(tow.trailerX)&&Number.isFinite(tow.trailerZ);
 const offset=attached?[tow.trailerX-tow.x,tow.trailerZ-tow.z]:null;
 if(!tow?.trailer&&tow?.trailerArea==='valleyTrail'&&Number.isFinite(tow.trailerX)){
  const pos={x:tow.trailerX,z:tow.trailerZ};
  relocate(pos,'valleyTrail','area');
  if(pos.area)tow.trailerArea=pos.area;
  tow.trailerX=pos.x;tow.trailerZ=pos.z;
 }
 for(const p of Object.values(actors))relocate(p,p?.area,'area');
 if(attached){
  tow.trailerX=tow.x+offset[0];tow.trailerZ=tow.z+offset[1];tow.trailerArea=tow.area;
 }
 function move(p){
  if(!Number.isFinite(p?.x)||!Number.isFinite(p.z))return;
  if(Number.isFinite(p.angle))p.angle+=yaw(p.x,p.z);
  [p.x,p.z]=survey(p.x,p.z);
 }
 if(!surveyed&&data.region==='village')move(data.player);
 for(const p of Object.values(actors))if(!surveyed&&p?.area==='village')move(p);
 const t=data.tractor;
 if(!surveyed&&t&&(t.trailer?t.area:t.trailerArea)==='village'&&Number.isFinite(t.trailerX)&&Number.isFinite(t.trailerZ)){
  if(Number.isFinite(t.trailerAngle))t.trailerAngle+=yaw(t.trailerX,t.trailerZ);
  [t.trailerX,t.trailerZ]=survey(t.trailerX,t.trailerZ);
 }
 if(data.region==='village'||Object.values(actors).some(p=>p?.area==='village'))data.townSurvey=1;
 const pending={};
 for(const [id,p] of Object.entries({tractor:data.tractor,pickup:data.pickup,horse:data.gathered?.["rural-economy"]?.horse})){
  if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&["lake","valleyTrail","village","beach"].includes(p.area))pending[id]={area:p.area,x:p.x,z:p.z};
 }
 if(Object.keys(pending).length)data.santa7Pending=pending;
 data.santa7=3;
}
