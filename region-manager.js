import {districtDatum} from './v5-layout.js';
import {planned,exitAt} from './plan7.js';
import {layoutTown} from './town-placement.js';
import {survey} from './town-survey.js';
import {checkOldParking} from './santa7-parked.js';
import {districts,locate,sectors,distance,outsideWalkable} from './v5-layout.js?v=0.61.11';
import {buildCrossroads} from './santa-cruz.js?v=0.61.15';
import {decorateOtherInterior} from './interior-cartoon.js?v=0.58.8';
import {lotPoint} from './lot-layout.js?v=0.60.18';
import {attachBirdEncounters} from './bird-encounters.js?v=0.61.12';
import {stationDistance} from './station-controls.js?v=0.61.24';
import {prepareInteriorFurniture} from './interior-furniture.js?v=0.60.15';
import {buildCoop} from './region-coop.js?v=0.61.24';
import {addVillageStreets} from './village-streets.js?v=0.61.11';
import {SERVICES,addVillageServices,addHorseFacilities,buildAgro,buildVet,buildClothes,buildArt,buildBirdClub,buildMechanic,buildHaras,buildHarasOffice} from './village-services.js?v=0.61.24';
import {addVillageExpansion} from './village-expansion.js?v=0.61.11';
import {buildResidentHome,addCherryScenery} from './rural-village.js?v=0.61.15';
import {buildCapoeiraHall} from './alforria-academy.js?v=0.58.8';
import {applyRelief,terrainHeight} from './valley-terrain.js?v=0.61.11';
import {migrateFarmLayout,farmPoint} from './farm-customization.js?v=0.61.0';
import {buildToolRoom} from './tool-room.js?v=0.61.0';
import {migrateCultivation} from './cultivation-layout.js?v=0.61.0';
import {MAIN_FARM_BOUNDS} from './farm-layout.js?v=0.47';
import {colliderContains,compactSceneColliders} from './scene-collisions.js?v=0.47';
import {buildLighthouseUpper} from './lighthouse-upper.js?v=0.58.8';
import {INTERIOR_DESTINATIONS} from './interior-catalog.js?v=0.61.11';
import {buildChapel,buildLibrary,buildClinic} from './interiors-civic.js?v=0.61.11';
import {buildInn,buildRosaHouse,buildFisherHouse} from './interiors-homes.js?v=0.60.25';
import {buildSmithy,buildCarpenter,buildMine,buildLighthouse} from './interiors-workshops.js?v=0.60.25';
import {buildLake,buildHomestead} from './region-homesteads.js?v=0.61.11';
import {migrateHomesteads,lotState} from './homestead-rules.js?v=0.61.11';
import {addMapFauna} from './fauna-art.js?v=0.61.0';
import {createKit} from './region-kit.js?v=0.61.0';
import {buildHouse,buildBarn} from './region-interiors.js?v=0.61.24';
import {buildVillage} from './region-village.js?v=0.61.15';
import {buildMountain,buildBeach} from './region-nature.js?v=0.61.11';
import {buildMarket} from './region-market.js?v=0.60.25';
export const DESTINATIONS=[{id:'farm',label:'Sua fazenda',description:'Cultivo amplo, construções e caminhos até as bordas',icon:'✿'},{id:'house',label:'Sua casa',description:'Cozinha, lareira, quarto e descanso',icon:'⌂'},{id:'barn',label:'Celeiro',description:'Vacas, ovelhas e cuidados',icon:'♧'},{id:'toolroom',label:'Quarto de ferramentas',description:'Prateleiras, sementes e bebidas refrescantes',icon:'⚒'},{id:'village',label:'Vila Santa Cruz',description:'Praça Nicanor Sampaio Albers, jardins, riacho e bairro do pomar',icon:'♜'},{id:'market',label:'Mercado da Vila',description:'Prateleiras e sementes das quatro estações',icon:'♧'},{id:'mountain',label:'Montanha da Lua',description:'Bosque, riacho, mina e águas termais',icon:'▲'},{id:'beach',label:'Praia das Conchas',description:'Grupo Alforria, mar, píer e praia ampliada',icon:'≈'}];
DESTINATIONS.push({id:'coop',label:'Galinheiro',description:'Galinhas, ninhos, ovos e ração',icon:'♧',interior:true});
DESTINATIONS.push({id:'lake',label:'Represa Morelli',description:'Terrenos à venda e oficina do lenhador',icon:'≈'},{id:'homestead',label:'Sua fazenda do lago',description:'Limpar, plantar e construir do zero',icon:'⌂'});
DESTINATIONS.push(...INTERIOR_DESTINATIONS);
DESTINATIONS.push({id:'haras',label:'Haras Boa Esperança',description:'Cavalos, pista de treino e acessórios',icon:'♘'},...SERVICES.map(a=>({id:a.id,label:a.name,description:'Lojas e serviços de Vila Santa Cruz',icon:'⌂',interior:true})),{id:'harasOffice',label:'Sede do Haras',description:'Compra, venda e acessórios de cavalos',icon:'♘',interior:true});
const builders={coop:buildCoop,agroShop:buildAgro,vetClinic:buildVet,clothesShop:buildClothes,artSchool:buildArt,birdClub:buildBirdClub,mechanic:buildMechanic,haras:buildHaras,harasOffice:buildHarasOffice,residentHome:buildResidentHome,capoeiraHall:buildCapoeiraHall,valleyTrail:buildCrossroads,toolroom:buildToolRoom,lighthouseUpper:buildLighthouseUpper,chapel:buildChapel,library:buildLibrary,clinic:buildClinic,inn:buildInn,rosaHouse:buildRosaHouse,fisherHouse:buildFisherHouse,smithy:buildSmithy,carpenter:buildCarpenter,mine:buildMine,lighthouse:buildLighthouse,lake:buildLake,homestead:buildHomestead,market:buildMarket,house:buildHouse,barn:buildBarn,village:buildVillage,mountain:buildMountain,beach:buildBeach};
import {resourceCleared} from './player-skills.js?v=5';
import {addLargeFarmStumps} from './large-stumps-art.js?v=1';
const outdoorAreas=new Set(['haras','farm','village','mountain','beach','lake','homestead','valleyTrail']);
export function isIndoorArea(id){return typeof id==='string'&&Object.hasOwn(builders,id)&&!outdoorAreas.has(id)}
export function createRegionManager({scene,state,bake,farmRoot,farmColliders,onChange,onLeave,onCache,onDiscard,canTravel=()=>true,vehicleSpawn=()=>true}){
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
  const shipping=farmPoint(state,'shipping'),well=farmPoint(state,'well',0,1.5),hammock=farmPoint(state,'hammock',0,1.7);
  k.interact({...shipping,type:'shipping',label:'Entregar colheita na caixa de vendas',radius:1.5});
  k.interact({...well,type:'well',label:'Encher o regador no poço',radius:1.5});
  k.interact({...hammock,type:'hammock',label:'Deitar e descansar na rede',radius:1.6});
  for(const c of k.colliders)c.farmMarker=true;farmColliders.push(...k.colliders);compactSceneColliders(farmColliders);
  farm.portals=k.portals.filter(p=>!districts[p.to]);farm.interactions=k.interactions;farm.signs=k.signs;farm.portalVisit=++portalVisit;
  if(['house','barn','toolroom'].includes(active.id)&&state.buildingReturn?.area!=='homestead'){const door=farmPoint(state,active.id,0,4.2);for(const p of active.portals||[])if(p.to==='farm')p.spawn=[door.x,door.z];}
  markers=bake(k.fixed);markers.name='farm-destinations';farmRoot.add(markers);return farm;
 }
 refreshFarmLayout();addCherryScenery(farm,state,terrainHeight);
 function localFits(region,x,z,ignoreJumpable=false){if(!Number.isFinite(x)||!Number.isFinite(z))return false;if(region.id==='lighthouseUpper'&&Math.hypot(x,z)>4.85)return false;const b=region.bounds;if(x<b[0]+.25||x>b[1]-.25||z<b[2]+.25||z>b[3]-.25)return false;for(const c of region.colliders){if(ignoreJumpable&&c.jumpable===true)continue;if(colliderContains(c,x,z,.23))return false}return true}
 function safeSpawn(region,desired,restore){
  // Retornos e teletransportes não percorrem os passos intermediários da física.
  if(region.id==='valleyTrail'&&active?.id==='residentHome'){
   const door=region.portals.find(p=>p.data?.homeId===state.residentHome);
   if(door)desired=door.data.returnSpawn;
  }
  const safe=([x,z])=>localFits(region,x,z)&&
   (!planned||region.id!=='village'||locate(x,z)==='village')&&
   (!planned||region.id!=='beach'||locate(x+districts.beach[0],z+districts.beach[1])==='beach')&&(
   region.id!=='valleyTrail'||(locate(x,z)==='valleyTrail'&&outsideWalkable(x,z)))&&
    vehicleSpawn(region,x,z,restore?state.player.angle:Math.PI/4);
  if(desired&&safe(desired))return desired;
  if(restore&&desired?.every(Number.isFinite)){
   for(let i=1;i<=(region.id==="lake"?88:region.id==="valleyTrail"?72:32);i++)for(let j=0;j<8*i;j++){
    const angle=j*Math.PI/(4*i),point=[desired[0]+i*.25*Math.cos(angle),desired[1]+i*.25*Math.sin(angle)];
    if(safe(point))return point;
   }
  }
  if(safe(region.spawn))return region.spawn;
  for(let r=.5;r<7;r+=.5)for(let i=0;i<16;i++){
   const a=i*Math.PI/8,p=[region.spawn[0]+Math.sin(a)*r,region.spawn[1]+Math.cos(a)*r];
   if(safe(p))return p;
  }
  throw Error('Área sem ponto de entrada: '+region.id);
 }
 // The transition guard uses the same coordinates as the physics step.
 // Keep the player in the owning district and translate the scenery instead.
 const pool=new Map([['farm',farm]]);
 farm.bounds=districts.farm.slice(2).map((a,i)=>a+(i%2?3:-3));
 function assemble(id){
  const next=id==='farm'?farm:id==='valleyTrail'?buildCrossroads(state,bake):builders[id](state);
  if(next.indoors&&state.buildingReturn?.area==='homestead'){for(const p of next.portals)if(p.to==='farm'){p.to='homestead';const exit=['house','barn'].includes(id)?lotPoint(state.homesteads.lots[state.buildingReturn.lotId],id,id==='house'?-.5:0,3.45):{x:10,z:10};p.spawn=[exit.x,exit.z];}}
  else if(['house','barn','toolroom'].includes(id)){const door=farmPoint(state,id,0,4.2);for(const p of next.portals)if(p.to==='farm')p.spawn=[door.x,door.z];}
  if(id==='coop'){const door=farmPoint(state,'coop',-1.35,3.7);for(const p of next.portals)if(p.to==='farm')p.spawn=[door.x,door.z]}
  if(id==='library')next.interactions.push({type:'tutorialBooks',x:0,z:3,radius:1.5,label:'Manuais do jogo · aprender a jogar'});if(id==='house'){const wardrobe={type:'wardrobe',x:4.35,z:-1.7,radius:1.5,label:'Abrir guarda-roupa',sign:{x:4.90,y:1.1,z:-1.7,width:1.4,height:2.2,rotation:-Math.PI/2}};next.interactions.push(wardrobe);next.signs.push(wardrobe);next.colliders.push({x:5.3,z:-1.7,w:.72,d:1.4})}if(id==='market')next.interactions.push({type:'festiveShop',x:0,z:1.5,radius:1.8,label:'Enfeites de Natal'});if(id==='mountain')next.colliders.push({x:6,z:11,r:.3});if(id==='mountain')next.interactions.push({type:'christmasPine',x:6,z:11,radius:1.8,label:'Pinheiro para o Natal'});if(id!=='valleyTrail')applyRelief(next);addVillageExpansion(next,state);addVillageServices(next);addVillageStreets(next);addHorseFacilities(next,state);if(id!=='valleyTrail')attachBirdEncounters(next,state,terrainHeight);if(id!=='farm'&&id!=='valleyTrail')addCherryScenery(next,state,terrainHeight);if(id!=='farm'){prepareInteriorFurniture(next,state);const shipping=next.fixed.getObjectByName('shipping-box');if(shipping)next.dynamic.add(shipping);decorateOtherInterior(next);
   if(next.indoors)for(const portal of next.portals){
    if(portal.to==='village'&&portal.spawn)portal.spawn=planned?exitAt(id,portal.spawn):survey(...portal.spawn);
   }
   if(!planned)layoutTown(next);
   const art=bake(next.fixed,id==='valleyTrail'?24:8);art.name=id+'-static';next.root.remove(next.fixed);next.fixed.clear();next.root.add(art)}
  if(districts[id]){
   next.viewHeight=15;
   next.portals=next.portals.filter(p=>!districts[p.to]);
   if(id!=='valleyTrail'){
    // Give a complete hitch clearance at a border; the destination checks
    // the solids on the other side before accepting the next footstep.
    next.bounds=districts[id].slice(2).map((a,i)=>a+(i%2?3:-3));
    if(planned&&id==="village")next.bounds[1]=85;
    if(planned&&id==="beach")next.bounds[2]=9-districts.beach[1]-3;
   }
  }
  return next
 }
 function ensure(id){
  if(!pool.has(id)){const next=assemble(id);checkOldParking(state,next);pool.set(id,next);onCache?.(next)}
  return pool.get(id)
 }
 function discard(id){
  const r=pool.get(id);if(!r)return;
  if(r===farm){r.root.visible=false;return}
  onDiscard?.(r);scene.remove(r.root);r.dispose();pool.delete(id)
 }
 function arrange(all=false){
  // Keep the original area coordinates for seasonal shading during crossings.
  if(districts[active.id])active.mapOrigin=districts[active.id];
  if(!districts[active.id]){for(const id of [...pool.keys()])if(id!=='valleyTrail')discard(id);const t=pool.get('valleyTrail');if(t)t.root.visible=false;return}
  const [ax,az]=districts[active.id],x=ax+state.player.x,z=az+state.player.z;
  for(const id of [...sectors,'valleyTrail']){
   const [u,v,l,r,t,b]=districts[id];
   let gap=distance(id,x,z);
   if(id==='valleyTrail'){
    const [,,L,R,T,B]=districts[active.id];
    gap=active.id===id?0:Math.min(x-ax-L,R-x+ax,z-az-T,B-z+az)
   }
   if(!all&&gap>(pool.has(id)?32:19)){
    const prev=pool.get(id);if(prev){prev.root.visible=false;if(gap>52&&id!=='valleyTrail')discard(id)}
    continue
   }
   const region=ensure(id);
   if(region.root.parent!==scene)scene.add(region.root);
   if(id==='farm'&&!region.root.visible)onCache?.(region);
   region.root.visible=true;
   region.root.position.set(u-ax,baseLevel(id)-baseLevel(active.id),v-az);
   region.root.updateMatrix();
  }
 }
 const baseLevel=districtDatum;
 function fits(region,x,z,ignore=false){
  if(region!==active||!districts[region.id])return localFits(region,x,z,ignore);
  const [a,b]=districts[region.id],u=x+a,v=z+b,id=locate(u,v),[X,Z]=districts[id];
  if(id==='valleyTrail'&&!outsideWalkable(u,v))return false;
  return localFits(ensure(id),u-X,v-Z,ignore)
 }
 // Keep the nose and drawbar in contact with real solids on both sides
 // of a seam. Never extend a neighbouring tile's rectangular bounds.
 function adjacentSolids(x,z,out){
  const [a,b,l,r,t,d]=districts[active.id];
  if(active.id!=='valleyTrail'&&Math.min(x-l,r-x,z-t,d-z)>4.4)return;
  for(const [id,area] of pool){
   if(id===active.id||!districts[id]||!area.root.visible||distance(id,x+a,z+b)>4.4)continue;
   const dx=districts[id][0]-a,dz=districts[id][1]-b;
   for(const c of area.colliders){
    if(c.stumpId||c.jumpable&&c.height<=.5)continue;
    const u=c.x+dx,v=c.z+dz;
    const range=4.4+Math.max(c.r||0,c.w||0,c.d||0,c.rx||0,c.rz||0);
    if(Math.abs(u-x)>range||Math.abs(v-z)>range)continue;
    const shifted={...c,x:u,z:v};
    if(c.passages)shifted.passages=c.passages.map(p=>({...p,x:p.x+dx,z:p.z+dz}));
    out.push(shifted);
   }
  }
 }
 function cross(){
  if(!districts[active.id])return;
  const p=state.player,[a,b]=districts[active.id],id=locate(p.x+a,p.z+b);
  if(id===active.id)return;
  const [x,z]=districts[id],delta={x:a-x,z:b-z},next=ensure(id);
  onLeave?.(active);
  if(active.id==='farm'){state.homePlots=state.plots;state.farmReturn={x:p.x,z:p.z,angle:p.angle}}
  p.x+=delta.x;p.z+=delta.z;
  active=next;state.region=id;next.portalVisit=++portalVisit;
  if(!state.visited?.includes(id))state.visited=[...(state.visited||[]),id];
  arrange();onChange?.(next,delta)
 }
 function travel(id,spawn,restore=false){
  if(!restore&&canTravel(id)===false)return active;
  migrateHomesteads(state);state.homePlots??=state.plots;if(id==='homestead'&&!lotState(state))id='lake';if(id!=='farm'&&!builders[id])id='farm';if(active.id===id&&!restore&&!spawn&&(id!=='homestead'||active.lotId===state.homesteads.selected))return active;
  if(!restore){if(active.id==='farm')state.homePlots=state.plots;if(active.id==='homestead'&&state.homesteads.lots[active.lotId])state.homesteads.lots[active.lotId].plots=state.plots;}
  state.plots=id==='homestead'?lotState(state).plots:state.homePlots;
  if(['house','barn','toolroom'].includes(id)){if(active.id==='homestead')state.buildingReturn={area:'homestead',lotId:active.lotId};else if(!['house','barn','toolroom'].includes(active.id))state.buildingReturn=null;}
  if(id==='coop')state.buildingReturn=null;
  if(id==='lake'&&(active.id==='homestead'||(active.id==='lake'&&restore)))discard('lake');
  const next=districts[id]?ensure(id):assemble(id);
  const requested=spawn||(restore?[state.player.x,state.player.z]:id==='farm'&&state.farmReturn?[state.farmReturn.x,state.farmReturn.z]:null),position=safeSpawn(next,requested,restore);
  onLeave?.(active);if(active.id==='farm'&&id!=='farm'&&!restore)state.farmReturn={x:state.player.x,z:state.player.z,angle:state.player.angle};if(!districts[active.id]){scene.remove(active.root);active.dispose()}if(!districts[id])scene.add(next.root);active=next;next.portalVisit=++portalVisit;state.region=id;state.player.x=position[0];state.player.z=position[1];if(!restore)state.player.angle=id==='farm'&&state.farmReturn&&Number.isFinite(state.farmReturn.angle)?state.farmReturn.angle:Math.PI/4;state.visited=Array.from(new Set([...(Array.isArray(state.visited)?state.visited.filter(x=>DESTINATIONS.some(d=>d.id===x)):[]),id]));arrange();onChange?.(next);return next;
 }
 function nearby(allowed=()=>true){let best=null,dist=Infinity;for(const p of [...active.portals,...active.interactions]){if(!allowed(p))continue;const d=stationDistance(p,state.player.x,state.player.z),rank=d+(p.reachCollider?.w ? .30 : 0);if(d<(p.radius??1.6)&&rank<dist){best=p;dist=rank}}return best}
 const saved=state.region;
 if(saved==='valleyTrail'&&!state.vilaAtlas){
  // A legacy trail coordinate represented a different road for each pair.
  const p=state.player;p.x=50;p.z=6.8
 }
 state.vilaAtlas=1;travel(saved||'farm',undefined,true);
 return {adjacentSolids,cross,arrange,travel,refreshFarmLayout,nearby,fits,get active(){return active},get destinations(){return DESTINATIONS},get isFarm(){return active.id==='farm'},get indoors(){return !!active.indoors},update(dt,time){if(districts[active.id])arrange();active.update(dt,time)}};
}
