import {buildCoopHen} from './coop-hen-study.js?v=0.58.1';
import {dressCoop,coopNest,coopPot,coopCorn} from './coop-look.js?v=0.58.1';
import {createInteriorRoom,group} from './rural-room.js?v=0.55.2';
import {barnCareDisplay} from './region-interiors.js?v=0.58.1';
import {LIVESTOCK as ANIMALS,animalStatus,migrateAnimalCare} from './animal-care.js?v=0.56.0';
import {migrateTransport,indoorStall,transportRoster} from './transport-rules.js?v=0.56.0';
import {availableEggs} from './simulation.js?v=0.56.0';
export function buildCoop(state){
 migrateAnimalCare(state);migrateTransport(state);
 const k=createInteriorRoom({id:'coop',label:'Galinheiro',w:10,d:9,wall:'#694831',floor:'#967653',windows:false,floorKind:'earth',wallKind:'wood',returnTo:'farm',returnSpawn:[-12.85,24.3]}),F=k.fixed;
 dressCoop(k);
 const haySlots=[],residents=[],eggMeshes=[],assigned=new Set(transportRoster(state,'coop').map(a=>a.id));
 for(const [i,hen]of ANIMALS.filter(a=>a.species==='chicken'&&(!a.forSale||animalStatus(state,a.id).alive)).entries()){
  const x=[-3.3,-1.1,1.1,3.3][i],nest=group(F,x,0,-3.45);
  coopNest(k,nest,i);
  k.solid(x,-3.45,2.08,1.08,{height:.88});
  const egg=k.ball(k.dynamic,'#f2e5c5',x,.28,-3.25,.11,.15,.11);eggMeshes.push({hen:hen.id,egg});
  k.interact({x,z:-2.2,type:'eggs',radius:1.3,label:'Recolher ovo de '+hen.name,data:{animalId:hen.id}});
  const dish=group(F,x,0,1.75);dish.name='coop-pot-'+hen.id;coopPot(k,dish);
  const cornAnchor=group(k.dynamic,x,0,1.75);cornAnchor.name='coop-grains-'+hen.id;
  const grain=coopCorn(cornAnchor,i);haySlots.push({id:hen.id,filled:grain});
  k.roundSolid(x,1.75,.36,{height:.24});
  if(assigned.has(hen.id))k.interact({x,z:2.4,type:'feed',radius:.95,label:'Ração de '+hen.name,data:{animalId:hen.id}});
  if(state.animalLocations[hen.id]==='barn'&&!state.herdRoutes?.[hen.id]&&animalStatus(state,hen.id).alive){const p=indoorStall(hen.id),object=buildCoopHen(k,p.x,p.z,i*2,hen.id);residents.push({id:hen.id,object,height:1.29})}
 }
 k.animate(()=>{const eggs=new Set(availableEggs(state,'farm').map(a=>a.id));for(const {hen,egg}of eggMeshes)egg.visible=eggs.has(hen)});
 // Barn status cards are shared, but its feed slot updater uses the barn roster.
 barnCareDisplay(k,state,residents,[]);
 const refreshCorn=()=>{for(const slot of haySlots)slot.filled.visible=assigned.has(slot.id)&&animalStatus(state,slot.id).fed};
 refreshCorn();k.animate(refreshCorn);
 const chest=group(k.dynamic,-4.15,0,3.1);chest.name='coop-feed-chest';
 k.box(chest,'#795137',0,.39,0,1.0,.72,1.03,'wood');
 for(let i=0;i<5;i++)k.box(chest,i%2?'#a47849':'#af8050',(i-2)*.21,.796,0,.205,.088,1.10,'wood');
 for(const x of[-.39,.39]){
  k.box(chest,'#b98e61',x,.40,.53,.102,.75,.042,'wood');
  k.box(chest,'#8e6948',x,.844,-.49,.10,.025,.15,'wood');
 }
 k.box(chest,'#ddd0a0',0,.58,.538,.34,.16,.035,'wood');
 k.box(chest,'#5c4a32',0,.42,.574,.19,.077,.056);
 k.solid(-4.15,3.1,1.12,1.13);
 k.interact({x:-3.1,z:3.05,type:'chickenSilo',radius:1.15,label:'Ração do silo · pegar uma porção'});
 const sign=k.sign(1.55,3.7,'Galinheiro');sign.userData.signPoint.type='barnBell';sign.userData.signPoint.data.area='coop';
 const room=k.finishRoom();room.viewHeight=8.8;room.residentIds=residents.map(a=>a.id);room.photoSubjects=residents.map(a=>({id:'barn-'+a.id,name:ANIMALS.find(h=>h.id===a.id).name,speciesId:'chicken',object:a.object,offsetY:.50}));return room;
}
