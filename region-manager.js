import {decorateOtherInterior} from './interior-cartoon.js?v=0.58.8';
import {lotPoint} from './lot-layout.js?v=0.56.0';
import {attachBirdEncounters} from './bird-encounters.js?v=0.55.0';
import {stationDistance} from './station-controls.js?v=0.60.15';
import {prepareInteriorFurniture} from './interior-furniture.js?v=0.60.15';
import {buildCoop} from './region-coop.js?v=0.60.15';
import {addVillageStreets} from './village-streets.js?v=0.55.0';
import {SERVICES,addVillageServices,addHorseFacilities,buildAgro,buildVet,buildClothes,buildArt,buildBirdClub,buildMechanic,buildHaras,buildHarasOffice} from './village-services.js?v=0.60.15';
import {addVillageExpansion} from './village-expansion.js?v=0.58.8';
import {buildResidentHome,addCherryScenery} from './rural-village.js?v=0.58.8';
import {buildCapoeiraHall} from './alforria-academy.js?v=0.58.8';
import {applyRelief,buildValleyTrail,terrainHeight} from './valley-terrain.js?v=0.58.8';
import {migrateFarmLayout,farmPoint} from './farm-customization.js?v=0.60.10';
import {buildToolRoom} from './tool-room.js?v=0.58.8';
import {migrateCultivation} from './cultivation-layout.js?v=0.56.0';
import {MAIN_FARM_BOUNDS} from './farm-layout.js?v=0.47';
import {colliderContains,compactSceneColliders} from './scene-collisions.js?v=0.47';
import {buildLighthouseUpper} from './lighthouse-upper.js?v=0.58.8';
import {INTERIOR_DESTINATIONS} from './interior-catalog.js?v=0.50';
import {buildChapel,buildLibrary,buildClinic} from './interiors-civic.js?v=0.58.8';
import {buildInn,buildRosaHouse,buildFisherHouse} from './interiors-homes.js?v=0.58.8';
import {buildSmithy,buildCarpenter,buildMine,buildLighthouse} from './interiors-workshops.js?v=0.58.8';
import {buildLake,buildHomestead} from './region-homesteads.js?v=0.60.10';
import {migrateHomesteads,lotState} from './homestead-rules.js?v=0.56.0';
import {addMapFauna} from './fauna-art.js?v=0.47';
import {createKit} from './region-kit.js?v=0.58.8';
import {buildHouse,buildBarn} from './region-interiors.js?v=0.60.12-sono1';
import {buildVillage} from './region-village.js?v=0.58.8';
import {buildMountain,buildBeach} from './region-nature.js?v=0.58.8';
import {buildMarket} from './region-market.js?v=0.58.8';
export const DESTINATIONS=[{id:'farm',label:'Sua fazenda',description:'Cultivo amplo, construções e caminhos até as bordas',icon:'✿'},{id:'house',label:'Sua casa',description:'Cozinha, lareira, quarto e descanso',icon:'⌂'},{id:'barn',label:'Celeiro',description:'Vacas, ovelhas e cuidados',icon:'♧'},{id:'toolroom',label:'Quarto de ferramentas',description:'Prateleiras, sementes e bebidas refrescantes',icon:'⚒'},{id:'village',label:'Vila Santa Cruz',description:'Praça São Benedito, jardins, riacho e bairro do pomar',icon:'♜'},{id:'market',label:'Mercado da Vila',description:'Prateleiras e sementes das quatro estações',icon:'♧'},{id:'mountain',label:'Montanha da Lua',description:'Bosque, riacho, mina e águas termais',icon:'▲'},{id:'beach',label:'Praia das Conchas',description:'Grupo Alforria, mar, píer e praia ampliada',icon:'≈'}];
DESTINATIONS.push({id:'coop',label:'Galinheiro',description:'Galinhas, ninhos, ovos e ração',icon:'♧',interior:true});
DESTINATIONS.push({id:'lake',label:'Lago dos Ipês',description:'Terrenos à venda e oficina do lenhador',icon:'≈'},{id:'homestead',label:'Sua fazenda do lago',description:'Limpar, plantar e construir do zero',icon:'⌂'});
DESTINATIONS.push(...INTERIOR_DESTINATIONS);
DESTINATIONS.push({id:'haras',label:'Haras Boa Esperança',description:'Cavalos, pista de treino e acessórios',icon:'♘'},...SERVICES.map(a=>({id:a.id,label:a.name,description:'Lojas e serviços de Vila Santa Cruz',icon:'⌂',interior:true})),{id:'harasOffice',label:'Sede do Haras',description:'Compra, venda e acessórios de cavalos',icon:'♘',interior:true});
const builders={coop:buildCoop,agroShop:buildAgro,vetClinic:buildVet,clothesShop:buildClothes,artSchool:buildArt,birdClub:buildBirdClub,mechanic:buildMechanic,haras:buildHaras,harasOffice:buildHarasOffice,residentHome:buildResidentHome,capoeiraHall:buildCapoeiraHall,valleyTrail:buildValleyTrail,toolroom:buildToolRoom,lighthouseUpper:buildLighthouseUpper,chapel:buildChapel,library:buildLibrary,clinic:buildClinic,inn:buildInn,rosaHouse:buildRosaHouse,fisherHouse:buildFisherHouse,smithy:buildSmithy,carpenter:buildCarpenter,mine:buildMine,lighthouse:buildLighthouse,lake:buildLake,homestead:buildHomestead,market:buildMarket,house:buildHouse,barn:buildBarn,village:buildVillage,mountain:buildMountain,beach:buildBeach};
import {resourceCleared} from './player-skills.js?v=5';
import {addLargeFarmStumps} from './large-stumps-art.js?v=1';
const outdoorAreas=new Set(['haras','farm','village','mountain','beach','lake','homestead','valleyTrail']);
export function isIndoorArea(id){return typeof id==='string'&&Object.hasOwn(builders,id)&&!outdoorAreas.has(id)}
export function createRegionManager({scene,state,bake,farmRoot,farmColliders,onChange,onLeave,canTravel=()=>true}){
 migrateHomesteads(state);migrateCultivation(state);migrateFarmLayout(state);state.homePlots??=state.plots;if(state.region==='homestead'&&lotState(state))lotState(state).plots=state.plots;else state.homePlots=state.plots;
 const faunaKit=createKit(),farmPhotoSubjects=addMapFauna(faunaKit,'farm');farmColliders.push(...faunaKit.colliders);farmRoot.add(faunaKit.dynamic);const faunaArt=bake(faunaKit.fixed);faunaArt.name='farm-fauna';farmRoot.add(faunaArt);
 const farm={photoSubjects:farmPhotoSubjects,id:'farm',label:'Sua fazenda',root:farmRoot,bounds:[...MAIN_FARM_BOUNDS],spawn:[-.8,1.6],viewHeight:12,indoors:false,colliders:farmColliders,portals:[],interactions:[],signs:[],update(){}};let active=farm,portalVisit=0,markers=null;
 function refreshFarmLayout(){
  migrateFarmLayout(state);if(markers){farmRoot.remove(markers);markers.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()});markers=null}
  for(let i=farmColliders.length-1;i>=0;i--)if(farmColliders[i].farmMarker)farmColliders.splice(i,1);
  const k=createKit();
  const sign=(id,dx,dz,label)=>{const p=farmPoint(state,id,dx,dz);k.sign(p.x,p.z,label)};
  const entry=(id,dz,label,spawn)=>{const p=farmPoint(state,id,0,dz);k.portal({...p,to:id,spawn,autoRadius:id==='barn'?.70:.65,label})};
  sign('house',-3.15,2.5,'Sua casa');sign('barn',3.0,2.4,'Celeiro');sign('toolroom',2.5,2.2,'Quarto de ferramentas');
  entry('house',2.6,'Entrar em casa',[0,3.3]);entry('barn',2.5,'Entrar no celeiro',[0,4.4]);entry('toolroom',2.3,'Entrar no quarto de ferramentas',[0,3.3]);
  sign('coop',-3.6,2.8,'Galinheiro');
  const coopDoor=farmPoint(state,'coop',-1.35,2.2);k.portal({...coopDoor,to:'coop',spawn:[0,3.3],autoRadius:.65,label:'Entrar no galinheiro'});
  const silo=farmPoint(state,'coop',2.5,1.6);k.interact({...silo,type:'chickenSilo',radius:1.5,label:'Silo · pegar ração para galinhas'});
  const bell=farmPoint(state,'coop',.95,2.8);k.interact({...bell,type:'barnBell',radius:1,label:'Sino do galinheiro',data:{area:'coop'}});
  for(const point of k.interactions)if(point.type==='barnBell'&&!point.data?.area)point.data={...point.data,area:'barn'};
  k.sign(23,-17,'Vila Santa Cruz →');k.sign(-20.5,5.8,'← Montanha');k.sign(9.6,24.5,'Praia ↓');
  k.portal({x:24.9,z:-15,to:'village',spawn:[0,90],label:'Caminho da cidade',radius:1.4});
  k.portal({x:-20.9,z:8,to:'mountain',spawn:[0,13],label:'Trilha da montanha',radius:1.4});
  k.portal({x:12,z:24.8,to:'beach',spawn:[-13.5,9],label:'Trilha da praia',radius:1.4});
  const nodes=[['tree',-19,13],['tree',-19,16],['tree',-17,19],['rock',18,18],['rock',20,19]];
  nodes.forEach(([kind,x,z],i)=>{
   const id='fox-'+(kind==='tree'?'wood':'stone')+'-'+i;
   if(resourceCleared(state,id))return;
   if(farmColliders.some(c=>Math.hypot(x-c.x,z-c.z)<Math.max(c.r||0,(c.w||0)/2,(c.d||0)/2)+1.03))return;
   if(kind==='tree')k.tree(x,z,1.18);else k.rock(x,z,2.25);
   k.interact({x,z,type:'skillResource',radius:kind==='tree'?1.48:1.8,label:kind==='tree'?'Cortar árvore de madeira':'Quebrar rocha grande',data:{id,kind}});
  });
  addLargeFarmStumps(k,state,farmColliders);
  const shipping=farmPoint(state,'shipping',0,1.5),well=farmPoint(state,'well',0,1.5),hammock=farmPoint(state,'hammock',0,1.7);
  k.interact({...shipping,type:'shipping',label:'Entregar colheita na caixa de vendas',radius:1.5});
  k.interact({...well,type:'well',label:'Encher o regador no poço',radius:1.5});
  k.interact({...hammock,type:'hammock',label:'Deitar e descansar na rede',radius:1.6});
  for(const c of k.colliders)c.farmMarker=true;farmColliders.push(...k.colliders);compactSceneColliders(farmColliders);
  farm.portals=k.portals;farm.interactions=k.interactions;farm.signs=k.signs;farm.portalVisit=++portalVisit;
  if(['house','barn','toolroom'].includes(active.id)&&state.buildingReturn?.area!=='homestead'){const door=farmPoint(state,active.id,0,4.2);for(const p of active.portals||[])if(p.to==='farm')p.spawn=[door.x,door.z];}
  markers=bake(k.fixed);markers.name='farm-destinations';farmRoot.add(markers);return farm;
 }
 refreshFarmLayout();addCherryScenery(farm,state,terrainHeight);
 function fits(region,x,z,ignoreJumpable=false){if(!Number.isFinite(x)||!Number.isFinite(z))return false;if(region.id==='lighthouseUpper'&&Math.hypot(x,z)>4.85)return false;const b=region.bounds;if(x<b[0]+.25||x>b[1]-.25||z<b[2]+.25||z>b[3]-.25)return false;for(const c of region.colliders){if(ignoreJumpable&&c.jumpable===true)continue;if(colliderContains(c,x,z,.23))return false}return true}
 function safeSpawn(region,desired){if(desired&&fits(region,...desired))return desired;if(fits(region,...region.spawn))return region.spawn;for(let r=.5;r<7;r+=.5)for(let i=0;i<16;i++){const a=i*Math.PI/8,p=[region.spawn[0]+Math.sin(a)*r,region.spawn[1]+Math.cos(a)*r];if(fits(region,...p))return p}throw Error('Área sem ponto de entrada: '+region.id)}
 function travel(id,spawn,restore=false){
  if(!restore&&canTravel(id)===false)return active;
  migrateHomesteads(state);state.homePlots??=state.plots;if(id==='homestead'&&!lotState(state))id='lake';if(id!=='farm'&&!builders[id])id='farm';if(active.id===id&&!restore&&!spawn&&(id!=='homestead'||active.lotId===state.homesteads.selected))return active;
  if(!restore){if(active.id==='farm')state.homePlots=state.plots;if(active.id==='homestead'&&state.homesteads.lots[active.lotId])state.homesteads.lots[active.lotId].plots=state.plots;}
  state.plots=id==='homestead'?lotState(state).plots:state.homePlots;
  if(['house','barn','toolroom'].includes(id)){if(active.id==='homestead')state.buildingReturn={area:'homestead',lotId:active.lotId};else if(!['house','barn','toolroom'].includes(active.id))state.buildingReturn=null;}
  if(id==='coop')state.buildingReturn=null;
  const next=id==='farm'?farm:builders[id](state);
  if(next.indoors&&state.buildingReturn?.area==='homestead'){for(const p of next.portals)if(p.to==='farm'){p.to='homestead';const exit=['house','barn'].includes(id)?lotPoint(state.homesteads.lots[state.buildingReturn.lotId],id,id==='house'?-.5:0,3.45):{x:10,z:10};p.spawn=[exit.x,exit.z];}}
  else if(['house','barn','toolroom'].includes(id)){const door=farmPoint(state,id,0,4.2);for(const p of next.portals)if(p.to==='farm')p.spawn=[door.x,door.z];}
  if(id==='coop'){const door=farmPoint(state,'coop',-1.35,3.7);for(const p of next.portals)if(p.to==='farm')p.spawn=[door.x,door.z]}
  if(id==='library')next.interactions.push({type:'tutorialBooks',x:0,z:3,radius:1.5,label:'Manuais do jogo · aprender a jogar'});if(id==='house'){const wardrobe={type:'wardrobe',x:4.35,z:-1.7,radius:1.5,label:'Abrir guarda-roupa',sign:{x:4.90,y:1.1,z:-1.7,width:1.4,height:2.2,rotation:-Math.PI/2}};next.interactions.push(wardrobe);next.signs.push(wardrobe);next.colliders.push({x:5.3,z:-1.7,w:.72,d:1.4})}if(id==='market')next.interactions.push({type:'festiveShop',x:0,z:1.5,radius:1.8,label:'Enfeites de Natal'});if(id==='mountain')next.colliders.push({x:6,z:11,r:.3});if(id==='mountain')next.interactions.push({type:'christmasPine',x:6,z:11,radius:1.8,label:'Pinheiro para o Natal'});applyRelief(next);addVillageExpansion(next,state);addVillageServices(next);addVillageStreets(next);addHorseFacilities(next,state);attachBirdEncounters(next,state,terrainHeight);if(id!=='farm')addCherryScenery(next,state,terrainHeight);if(id!=='farm'){prepareInteriorFurniture(next,state);const shipping=next.fixed.getObjectByName('shipping-box');if(shipping)next.dynamic.add(shipping);decorateOtherInterior(next);const art=bake(next.fixed,8);art.name=id+'-static';next.root.remove(next.fixed);next.fixed.clear();next.root.add(art)}
  const requested=spawn||(restore?[state.player.x,state.player.z]:id==='farm'&&state.farmReturn?[state.farmReturn.x,state.farmReturn.z]:null),position=safeSpawn(next,requested);
  onLeave?.(active);if(active.id==='farm'&&id!=='farm'&&!restore)state.farmReturn={x:state.player.x,z:state.player.z,angle:state.player.angle};if(active.id!=='farm'){scene.remove(active.root);active.dispose()}farmRoot.visible=id==='farm';if(id!=='farm')scene.add(next.root);active=next;next.portalVisit=++portalVisit;state.region=id;state.player.x=position[0];state.player.z=position[1];if(!restore)state.player.angle=id==='farm'&&state.farmReturn&&Number.isFinite(state.farmReturn.angle)?state.farmReturn.angle:Math.PI/4;state.visited=Array.from(new Set([...(Array.isArray(state.visited)?state.visited.filter(x=>DESTINATIONS.some(d=>d.id===x)):[]),id]));onChange?.(next);return next;
 }
 function nearby(allowed=()=>true){let best=null,dist=Infinity;for(const p of [...active.portals,...active.interactions]){if(!allowed(p))continue;const d=stationDistance(p,state.player.x,state.player.z),rank=d+(p.reachCollider?.w ? .30 : 0);if(d<(p.radius??1.6)&&rank<dist){best=p;dist=rank}}return best}
 const saved=state.region;travel(saved||'farm',undefined,true);
 return {travel,refreshFarmLayout,nearby,fits,get active(){return active},get destinations(){return DESTINATIONS},get isFarm(){return active.id==='farm'},get indoors(){return !!active.indoors},update(dt,time){active.update(dt,time)}};
}
