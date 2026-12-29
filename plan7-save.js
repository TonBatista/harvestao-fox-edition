import {lots as baseLots} from './block7-data.js';
import {plots} from './districts7.js';
const lots={...baseLots,...plots};
import {capeZ,workshopDoor} from './survey7.js';
import {eastGap,homeSites,foothills,records,parcels,nearest,bandstand} from './plan7.js';
import {prepareSanta7} from './santa7-migration.js';

// The region layer validates exact collision clearance when it builds the tile.
// Use entrances for a person, the closest carriageway for wheeled equipment.
export function upgradeTown(s,store,key){
 if(s.eastPlan===6)return;
 const previous=s.streetPlan===7;
 if(previous&&s.coastPlan===5){
  if(store){
   const snapshot=key+'-before-east6';
   if(store.getItem(snapshot)===null){
    const copy=JSON.stringify(s);
    store.setItem(snapshot,copy);
    if(store.getItem(snapshot)!==copy)throw Error('Cópia do bairro leste não confirmada.');
   }
  }
  const h=foothills[s.residentHome];
  if(h){s.residentHomeArea='valleyTrail';s.residentHomeDoor=lots[s.residentHome]?.exit.slice()||[h[0],h[1]+3.7]}
  const here=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&eastGap(p.x,p.z)===0;
  if(s.region==='valleyTrail'&&here(s.player))s.region='village';
  const actors={tractor:s.tractor,pickup:s.pickup,horse:s.gathered?.['rural-economy']?.horse};
  for(const [id,p] of Object.entries(actors)){
   if(p?.area==='valleyTrail'&&here(p))p.area='village';
   if(p?.trailerArea==='valleyTrail'&&here({x:p.trailerX,z:p.trailerZ}))p.trailerArea='village';
   if(p&&['village','valleyTrail'].includes(p.area)){
    s.santa7Pending??={};
    s.santa7Pending[id]={area:p.area,x:p.x,z:p.z};
   }
  }
  s.eastPlan=6;
  return;
 }
 const backup=key+(previous?'-before-coast5':'-before-planta7');
 if(store.getItem(backup)===null){
  const original=store.getItem(key)??JSON.stringify(s);
  store.setItem(backup,original);
  if(store.getItem(backup)!==original)throw Error('A cópia da vila não foi confirmada.');
 }
 const t=s.tractor;
 const hitch=t?.trailer&&t.area==="village"&&Number.isFinite(t.trailerX)&&Number.isFinite(t.trailerZ)?[t.trailerX-t.x,t.trailerZ-t.z]:null;
 prepareSanta7(s,store,key);
 const h=s.residentHome,home=homeSites[h]||foothills[h];
 if(home){
  s.residentHomeArea=homeSites[h]?'village':'valleyTrail';
  s.residentHomeDoor=lots[h]?.exit.slice()||[home[0],home[1]+3.7];
 }
 const parking={...s.santa7Pending};
 const horse=s.gathered?.['rural-economy']?.horse;
 const seats=[['tractor',s.tractor],['pickup',s.pickup],['horse',horse]];
 function relocate(p,area,walk){
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return;
  const x=p.x,z=p.z;
  if(area==='lake'&&Math.hypot(x+31,z+22.2)<3)[p.x,p.z]=workshopDoor;
  if(area==='beach'&&z>=-15&&z<=-3&&x>=-4){
   p.z+=capeZ+9;
   if(x<1&&z>-4)p.z=capeZ+2;
  }
  if(!previous&&area==='village'){
   let distance=3.6,arrival=null;
   if(walk)for(const [id,r] of records){
    const house=homeSites[id.split(':')[1]],a=house||parcels[id];
    if(!a)continue;
    for(const [u,v] of r.antes_porta_ou_ancora){
     const d=Math.hypot(x-u,z-v);
     if(d<distance){arrival=[a[0],a[1]+(house?3.7:4.1)];distance=d}
    }
   }
   if(walk&&Math.hypot(x+1.33,z-6.18)<2.5)arrival=[0,bandstand];
   const lane=nearest(x,z,true);
   if(arrival)[p.x,p.z]=arrival;
   else if(!walk){p.x=lane.x;p.z=lane.z}
  }
  if(p.trailer&&Number.isFinite(p.trailerX)&&Number.isFinite(p.trailerZ)){
   p.trailerX+=p.x-x;p.trailerZ+=p.z-z;
  }
 }
 relocate(s.player,s.region,true);
 for(const [id,p] of seats){
  if(!p||!['village','lake','valleyTrail','beach'].includes(p.area))continue;
  relocate(p,p.area,id==='horse');
  parking[id]={area:p.area,x:p.x,z:p.z};
 }
 if(hitch){t.trailerX=t.x+hitch[0];t.trailerZ=t.z+hitch[1]}
 if(Object.keys(parking).length)s.santa7Pending=parking;
 if(t&&!t.trailer&&t.trailerArea==='beach'&&t.trailerX>=-4&&t.trailerZ>=-15&&t.trailerZ<=-3)t.trailerZ+=capeZ+9;
 s.streetPlan=7;s.coastPlan=5;s.eastPlan=6;
}
