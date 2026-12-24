import {buildCoopHen,COOP_HEN_SIZE} from './coop-hen-study.js?v=0.58.5';
import {dressCoop,coopNest,coopPot,coopCorn,finishCoopChest} from './coop-look.js?v=0.58.8';
import {createInteriorRoom,group} from './rural-room.js?v=0.60.25';
import {LIVESTOCK as ANIMALS,animalStatus,migrateAnimalCare} from './animal-care.js?v=0.61.11';
import {migrateTransport,indoorStall,transportRoster} from './transport-rules.js?v=0.61.24';
import {availableEggs} from './simulation.js?v=0.60.18';
export function buildCoop(state){
 migrateAnimalCare(state);migrateTransport(state);
 const k=createInteriorRoom({id:'coop',label:'Galinheiro',w:10,d:9,wall:'#a7754c',floor:'#c4a572',windows:false,floorKind:'earth',wallKind:'wood',returnTo:'farm',returnSpawn:[-12.85,24.3]}),F=k.fixed;
 dressCoop(k);
 k.solid(-.84,4.39,.18,.22);k.solid(.84,4.39,.18,.22);k.solid(4.68,-2.14,.22,.24);
 let eggReaching=null;const haySlots=[],residents=[],eggMeshes=[],assigned=new Set(transportRoster(state,'coop').map(a=>a.id));
 for(const [i,hen]of ANIMALS.filter(a=>a.species==='chicken'&&(!a.forSale||animalStatus(state,a.id).alive)).entries()){
  const x=[-3.3,-1.1,1.1,3.3][i],nest=group(F,x,0,-3.45);
  coopNest(k,nest,i);
  k.solid(x,-3.45,2.08,1.08,{height:.88});
  const egg=k.ball(k.dynamic,'#f2e5c5',x,.28,-3.25,.11,.15,.11);eggMeshes.push({hen:hen.id,egg});
  k.interact({x,z:-2.2,type:'eggs',radius:1.3,label:'Recolher ovo de '+hen.name,data:{animalId:hen.id,pickup:{x,z:-3.25,height:.28}}});
  const dish=group(F,x,0,1.75);dish.name='coop-pot-'+hen.id;coopPot(k,dish);
  const grain=coopCorn(dish,i);grain.name='coop-grains-'+hen.id;haySlots.push({id:hen.id,filled:grain});
  k.roundSolid(x,1.75,.36,{height:.24});
  if(assigned.has(hen.id))k.interact({x,z:2.4,type:'feed',furnitureNode:dish,radius:.95,label:'Ração de '+hen.name,data:{animalId:hen.id}});
  if(state.animalLocations[hen.id]==='barn'&&!state.herdRoutes?.[hen.id]&&animalStatus(state,hen.id).alive){const p=indoorStall(hen.id),object=buildCoopHen(k,p.x,p.z+[.38,-.42,.53,-.35][i],i*2,hen.id);residents.push({id:hen.id,object,height:1.29})}
 }
 k.animate(()=>{const eggs=new Set(availableEggs(state,'farm').map(a=>a.id));for(const {hen,egg}of eggMeshes)egg.visible=eggs.has(hen)||eggReaching===hen});
 const refreshCorn=()=>{const present=new Set(transportRoster(state,'coop').map(a=>a.id));for(const slot of haySlots)slot.filled.visible=present.has(slot.id)&&animalStatus(state,slot.id).fed};
 refreshCorn();let cornClock=0;k.animate(dt=>{cornClock+=dt;if(cornClock>=.15){cornClock=0;refreshCorn()}});
 const chest=group(F,-3.75,0,-.35);chest.scale.set(1.0965,.867,.901);chest.name='coop-feed-chest';chest.userData.interiorId=chest.name;chest.userData.previousInteriorId='-3.750:-0.350:1.430:1.200';
 finishCoopChest(k,chest);
 const body=k.solid(chest.position.x,chest.position.z,1.23,1.06,{angle:chest.rotation.y,height:.79,furnitureNode:chest});
 k.interact({x:chest.position.x,z:chest.position.z,type:'chickenSilo',furnitureNode:chest,reachCollider:body,radius:.90,label:'Ração do silo · pegar uma porção'});
 const sign=k.sign(1.55,3.7,'Galinheiro');sign.userData.signPoint.type='barnBell';sign.userData.signPoint.data.area='coop';
 const room=k.finishRoom();room.holdEggDuringReach=id=>{eggReaching=id};room.viewHeight=9.1;room.residentIds=residents.map(a=>a.id);room.photoSubjects=residents.map(a=>({id:'barn-'+a.id,name:ANIMALS.find(h=>h.id===a.id).name,speciesId:'chicken',object:a.object,offsetY:.50*COOP_HEN_SIZE}));return room;
}
