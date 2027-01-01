import {protectRim} from "./pico-rescue.js";
import {upgradeTown} from './plan7-save.js';
import {planned} from './plan7.js';
import {prepareSanta7} from './santa7-migration.js';
import {cargoOptions,restorePickup} from './pickup.js?v=0.61.24';
import {mountValleyMap} from './valley-map.js?v=0.61.11';
import {playEggCooking} from './egg-cooking.js?v=0.57.3';
import {stationAction,useStation,stationDistance} from './station-controls.js?v=0.61.24';
import {mountInteriorEditor} from './interior-editor.js?v=0.54.0';
import {ownsTool,packedTools,setToolPacked,usableTools,normalizeEquippedTool} from './tool-loadout.js?v=0.61.0';
import {mountDeveloperTools} from './developer-tools.js?v=0.48';
import {claimMower,economyState,harvestAnimal,mountRuralEconomy} from './rural-economy.js?v=0.61.24';
import {mountToolScroller} from './tool-scroller.js?v=0.51';
import {mountSleepTransition} from './sleep-transition.js?v=sono1';
import {mountValleyActivities,residentPortrait} from './valley-life.js?v=0.61.0';
import {routeForPortal} from './valley-terrain.js?v=0.61.11';
import {recoverTractorOnce} from './tractor-recovery.js?v=0.61.0';
import {mountFarmEditor} from './farm-editor.js?v=0.61.0';
import {migrateFarmLayout} from './farm-customization.js?v=0.61.0';
import {createPortalTrigger} from './portal-trigger.js?v=0.47';
import {migrateCultivation} from './cultivation-layout.js?v=0.61.0';
import {mountTitleScreen} from './title-screen.js?v=0.62.12';
import {mountCharacters} from './revisao/interface.js?v=0.62.12';
import {refreshPilotDyes} from './revisao/resident-pilot.js?v=0.60.25';
import {mountCooperative} from './multiplayer.js?v=0.62.12';
import {mountTelescopeView} from './telescope-view.js?v=0.47';
import {mountFieldInventory} from './field-inventory-ui.js?v=0.60.18';
import {migrateProfile} from './profile-rules.js?v=0.60.8';
import {mountProfileMenu} from './profile-menu.js?v=0.62.12';
import {mountHudCalendar} from './hud-calendar.js?v=0.60.18';
import {mountExpansionUI} from './expansion-ui.js?v=0.61.24';
import {migrateHomesteads,selectLot,lotState} from './homestead-rules.js?v=0.61.11';
import {migrateTransport,advanceHerd,propertyKey,recoverFarmBarn} from './transport-rules.js?v=0.61.24';
import {freshState,validSave,ITEMS,migrateSeedStorage,collectEgg,waterThree,hoeThree,CROPS,SEASONS,TOOLS,frontTile,harvestTarget,useTool,pick,ship,sleep,buy,advanceTime,stash,retrieve,retrieveNext,BAG_CAPACITY} from './simulation.js?v=0.61.0';
import {LIVESTOCK as ANIMALS,migrateAnimalCare,pickHay,returnHay,useChickenSilo,feedAnimal,petAnimal,animalStatus,advanceAnimalDay} from './animal-care.js?v=0.61.11';
import {mountSoundscape} from './soundscape.js?v=0.60.23';
import {mountFaunaEncounters} from './fauna-sounds.js?v=0.55.0';
import {mountPhotographyUI} from './photo-ui.js?v=0.62.12';
import {migrateBirding} from './birding.js?v=0.61.12';
import {mountJoystick} from './controls.js?v=0.47';
import {mountZoomControls} from './camera-controls.js?v=0.47';
import {createWorld} from './world.js?v=0.61.24';
import {award, xpForLevel, playerLevel, skillState, canStats, CANS, stoneCount, forgeCan, forgeAxe, axeGrade, AXES, LARGE_STUMP_PRACTICE, RECIPES, canCook, cookRecipe, discardKitchenItem, maxEnergy, practiceCount, hoeChargeReady, strikeResource, WEAR_TOOLS, toolCondition, toolPrice, toolBlocked, restoreTool, wearTool, moveVehicleWear, vehicleBreakdownNotice, requestVehicleTow, tractorCondition, cartCondition} from './player-skills.js?v=5';
import {FOX_SAVE_KEY,backupBeforeValley,openValleySave} from './fox-save-transfer.js?v=0.61.0';
const KEY=FOX_SAVE_KEY;
const $=id=>document.getElementById(id);let state=freshState(),storageOK=true,hasProgress=false,copiedOriginal=false;
let backupBlocked=false;
try{backupBeforeValley(localStorage)}catch{backupBlocked=true}
try{const {data,copied}=backupBlocked?{data:JSON.parse(localStorage.getItem(KEY))}:openValleySave(localStorage,validSave);if(validSave(data)){state=data;hasProgress=true;copiedOriginal=copied}}catch{backupBlocked=true}

if(hasProgress&&!backupBlocked){try{(planned?upgradeTown:prepareSanta7)(state,localStorage,KEY)}catch{backupBlocked=true}}else if(!hasProgress){state.santa7=3;if(planned){state.streetPlan=7;state.coastPlan=5;state.eastPlan=6}}state.townSurvey=1;
state.inventory??=[];migrateAnimalCare(state);migrateBirding(state);migrateHomesteads(state);migrateTransport(state);migrateProfile(state);migrateSeedStorage(state);migrateCultivation(state);migrateFarmLayout(state);
refreshPilotDyes(state.profile);economyState(state);skillState(state);normalizeEquippedTool(state);
if(planned&&hasProgress&&!backupBlocked){try{protectRim(state,localStorage,KEY)}catch{backupBlocked=true}}
const recoveredTractor=recoverTractorOnce(state);restorePickup(state);
const names={mower:'Cortador de grama',hand:'Mãos livres',hoe:'Enxada',water:'Regador',seed:'Sementes',sickle:'Foice',axe:'Machado',hammer:'Martelo',camera:'Câmera fotográfica',snowShovel:'Pá de neve',flashlight:'Lanterna',milker:'Ordenhadeira manual',shears:'Tesoura de tosquia',brush:'Escova de cavalos'};
const icons={mower:'M3 5h5l7 15h11v5H7v-5h8M9 26h1m12 0h1',flashlight:'M9 3h12v6l-4 5v10H13V14L9 9zM9 8h12M13 17h4',brush:'M7 8q8-5 16 0v8H7zM9 16v9m4-9v9m4-9v9m4-9v9',milker:'M9 12h11l2 14H7zm2 0V7h7v5m-4-5V3h10v4m-3 0v6m5-6v6',shears:'M12 16 23 4 19 16l-5 3m2-4L6 4l4 12 5 3M13 23a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm12 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',snowShovel:'M9 3h12v5H9zM15 8v12M7 18h16v5q-8 9-16 0z',hand:'M8 12V6a2 2 0 014 0v6m0-5a2 2 0 014 0v6m0-3a2 2 0 014 0v6c0 5-3 7-7 7-4 0-5-3-7-6l-2-3c-1-2 1-3 2-2l2 2V9',hoe:'M7 23L20 3M16 5l8 3-2 5-8-3',water:'M8 11h11v12H8zM10 11V6c0-4 8-4 8 0v5M19 17l5-7 3 2-6 8M5 14H2v6h6',seed:'M5 8h18l-1 17H6zM5 4h18v4H5zM14 21v-8m0 4c-5 0-6-4-6-4 5-1 6 4 6 4zm0-2c0-5 5-5 5-5 0 4-5 5-5 5',sickle:'M6 25l9-12M13 4c7-5 15 6 6 12l-5-3c6-3 4-8-1-9',axe:'M7 25L20 3M17 6l9 4-5 8-8-5',hammer:'M13 24V11M5 4h18v9H5z',camera:'M4 9h6l2-4h7l2 4h5v16H4zM21 17a6 6 0 11-12 0 6 6 0 0112 0'};
const toolScroller=mountToolScroller($('tools'));
let toolbarSignature='';
function renderToolBar(){
 const ids=usableTools(state),signature=ids.join(',');
 if(toolbarSignature===signature)return;
 toolbarSignature=signature;
 $('tools').innerHTML=ids.map((id,i)=>`<button data-tool="${id}" title="${names[id]}" aria-label="${names[id]}" aria-pressed="false"><svg viewBox="0 0 30 30"><path d="${icons[id]}"/></svg>${i<10?'<b>'+((i+1)%10)+'</b>':''}</button>`).join('');
 toolScroller.refresh();
}
renderToolBar();
let bagSeason=state.season,shopSeason=state.season;
function rest(){const previous=state.season;advanceAnimalDay(state);const result=sleep(state);if(previous!==state.season)world.refreshSkillResources();return result}
let world;try{world=await createWorld($('farm'),state);window.farmReady=true;if(new URLSearchParams(location.search).has("debug"))window.farmDebug={world,state};$('loading').remove()}catch(e){document.querySelector('#loading strong').textContent='Não foi possível carregar as artes da fazenda';document.querySelector('#loading span').textContent='Verifique sua conexão e recarregue a página.';console.error(e);throw e}
let sleeping=false,travelling=false,cooperative=null,titleScreen=null,profileReturn='',roomsFromTitle=false,helpFromTitle=false,newFromTitle=false;
const portalTrigger=createPortalTrigger();
let interiorEditor=null;let toastTimer,joy={x:0,y:0},keys=new Set(),clock=0,saveClock=0,context='';const paused=()=>!!interiorEditor?.active||travelling||sleeping||!!cooperative?.blocked||document.querySelector('dialog[open]')!==null;
mountZoomControls($('farm'),world,paused);
function notify(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3400)}
function savedState(){
 const player=world?.safePlayer||state.player,landing=world?.safeHorseJump;
 if(!landing)return {...state,player};
 const key='rural-economy',economy=state.gathered[key];
 return {...state,player,gathered:{...state.gathered,[key]:{...economy,horse:{...economy.horse,...landing}}}};
}
function save(){if(cooperative?.save())return;writeLocal()}
function writeLocal(){try{
 if(backupBlocked)throw Error('Salvamento protegido: exporte seu progresso antes de continuar.')
 localStorage.setItem(KEY,JSON.stringify({...savedState(),valleyRelease:1}));storageOK=true}catch{storageOK=false}$('saveStatus').textContent=storageOK?'Progresso salvo neste navegador.':'Salvamento indisponível. Use Baixar progresso para guardar sua fazenda.'}
function farmLabel(){return state.profile?.farmName||'Sua fazenda'}
function htmlText(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')}
function hud(){const previous=state.tool;if(normalizeEquippedTool(state)!==previous)world.toolModel(state.tool);renderToolBar();document.querySelector('.place').textContent=world.area==='farm'?farmLabel():world.region.label;document.querySelector('#menu h2').textContent=farmLabel();document.getElementById('playerGreeting').textContent=state.profile.playerName+' · Nível '+playerLevel(state);const weekday=['SEG','TER','QUA','QUI','SEX','SÁB','DOM'][(state.day-1)%7];$('date').textContent=`${state.day} ${weekday}`;$('time').textContent=String(Math.floor(state.minutes/60)%24).padStart(2,'0')+':'+String(Math.floor(state.minutes%60/10)*10).padStart(2,'0');$('season').textContent=`${SEASONS[state.season]} · Ano ${state.year}`;$('weather').textContent=state.season===3?'❄':state.weather==='rain'?'☁':'☀';$('money').textContent=state.money.toLocaleString('pt-BR');$('energy').textContent=state.stamina;$('energyFill').style.width=(100*state.stamina/maxEnergy(state))+'%';$('energy').title='Energia: '+state.stamina+' / '+maxEnergy(state);$('water').textContent=state.water;$('waterCapacity').textContent='/'+canStats(state).capacity;$('held').hidden=!state.held&&!state.carryingHay&&!world.stumpSelection;if(world.stumpSelection)$('held').textContent='Carregando um toco · X colocar · Y cancelar';else if(state.carryingHay)$('held').textContent='Carregando: fardo de feno · leve ao cocho';else if(state.held)$('held').textContent='Carregando: '+ITEMS[state.held].name;document.querySelectorAll('[data-tool]').forEach(b=>{b.classList.toggle('selected',b.dataset.tool===state.tool);b.setAttribute('aria-pressed',b.dataset.tool===state.tool?'true':'false')});$('toolName').textContent=state.tool==='seed'?`${CROPS[state.seed].name} · ${state.bags[state.seed]||0} sacos`:state.tool==='water'?canStats(state).name:names[state.tool];$('actionLabel').textContent=state.held&&world.nearTruck()?'Guardar':world.inTruck||world.nearTruck()?'Picape':world.driving?'Roçadeira':state.tool==='flashlight'?'Lanterna':state.tool==='camera'?'Fotografar':(world.area!=='farm'&&world.area!=='homestead')?'Interagir':state.tool==='hand'?'Pegar':'Usar';$('herdButton').hidden=!['barn','coop'].includes(world.area);if(['barn','coop'].includes(world.area)){$('herdSummary').textContent=ANIMALS.filter(a=>animalStatus(state,a.id).alive&&animalStatus(state,a.id).fed).length+'/'+ANIMALS.filter(a=>animalStatus(state,a.id).alive).length+' alimentados · Ver cuidados'}}
function select(id){if(!usableTools(state).includes(id))return false;if(world.stumpSelection&&id!=='hand')world.cancelStumpMove();state.tool=id;world.toolModel(id);hud();toolScroller.reveal(id);save();return true}
function result(r,action,source,collectionKind){const local=cooperative?.role!=='guest';const xp=r.changed&&r.xpAction&&local?award(state,r.xpAction,r.xpCount??1):null;const wear=r.changed&&local&&r.xpAction&&action?wearTool(state,action):'';notify([r.message,xp&&xp.after>xp.level?'Nível '+xp.after+'!':'',wear].filter(Boolean).join(' · '));if(r.changed){if(xp&&xp.after>xp.level)world.signal('level');if(r.shipped){world.shippingBounce();soundscape.shippingDrop()}const farm=world.area==='farm'||world.area==='homestead';
 const harvest=collectionKind?world.startCollection?.(collectionKind,source):farm&&action==='hand'&&r.xpAction==='harvest'&&world.startHarvest?.(r.harvestPlot);
 if(!harvest&&r.rebuildArea&&['barn','coop'].includes(world.area))world.travel(world.area,[state.player.x,state.player.z],true);
   if(farm&&!harvest)world.rebuild();if(action&&!harvest)world.act(action);if(r.effect)world.effect(r.effect);save();hud()}}
function distance(loc){return Math.hypot(state.player.x-loc.x,state.player.z-loc.z)}
function near(){if(world.area!=='farm'&&world.area!=='homestead')return '';if(world.area==='homestead')return '';const l=world.locations;if(distance(l.shipping)<1.5)return 'shipping';if(distance(l.house)<1.35)return 'house';if(distance(l.well)<1.6)return 'well';return ''}
function acceptDialog(){const dialog=[...document.querySelectorAll('dialog[open]')].at(-1);if(!dialog||dialog.id==='areaLoading')return;if(dialog.id==='bag'&&state.held){document.getElementById('bagStash').click();return}const focused=document.activeElement;if(dialog.contains(focused)&&focused.tagName==='BUTTON'&&!focused.disabled&&!focused.classList.contains('close')&&!focused.classList.contains('profile-close')){focused.click();return}const button=dialog.querySelector('button.primary:not([disabled]),button[type="submit"]:not([disabled])');button?.click()}
function cancelDialog(){const dialog=[...document.querySelectorAll('dialog[open]')].at(-1);if(!dialog||dialog.id==='areaLoading'||dialog.id==='titleScreen')return;if(dialog.id==='startMenu'&&!cooperative?.menu.canClose)return;if(dialog.id==='profileMenu'&&dialog.querySelector('.profile-close')?.hidden)return;const button=dialog.querySelector('button[data-close],button.close,button.profile-close:not([hidden]),button.profile-cancel:not([hidden])');if(button)button.click();else dialog.close()}
function runStation(point){if(world.busy||stationDistance(point,state.player.x,state.player.z)>=(point.radius??1.6))return;const action=stationAction(state,point),r=useStation(state,point);result(r,r.changed&&action?'hand':undefined,point,r.changed&&action&&state.held?'station':undefined)}
function siloReturn(point){return point?.type==='chickenSilo'&&state.held==='chickenFeed'}
function pickupMenu(){
 if(cooperative?.role!=='solo'){notify('A caminhonete está disponível no modo solo.');return}
 world.pickupGate(true);
 ruralUtilityDialog.addEventListener('close',()=>world.pickupGate(false),{once:true});
 const options=[];
 if(!world.inTruck)options.push({name:'Dirigir',primary:true,get disabled(){return !!(state.held||state.carryingHay)},run(){world.pickupGate(false);ruralUtilityDialog.close();result(world.togglePickup())}});
 cargoOptions(state,world.area,(title,text,buttons)=>openRuralUtility(title,text,[...options,...buttons]),()=>{world.invalidate();hud();save()});
}
function use(){if(interiorEditor?.active){interiorEditor.confirm();return}if(paused()){acceptDialog();return}if(world.busy)return;if(state.held&&world.nearTruck()){result(stash(state));return}if(world.inTruck||world.nearTruck()&&!world.stumpSelection){pickupMenu();return}if(world.stumpSelection){result(world.placeStump());return}const point=world.nearby(),n=near();if(point?.type==='waterfall'){if(!world.startBath())notify('Desça do veículo e deixe as mãos livres.');return}if(point?.type==='christmasTree'&&!world.driving&&!state.held&&!state.carryingHay){explore(point);return}if(world.horseRiding){ruralEconomy.handle({type:'horseCart'});return}if(world.driving){result(world.vehicleAction());return}if(['productMachine','chickenSilo'].includes(point?.type)){runStation(point);return}if((state.held==='chickenFeed'||state.held==='corn')&&point?.type==='feed'&&world.area==='coop'){result(feedAnimal(state,point.data.animalId),'feed');return}if(point?.type==='kitchenTrash'){throwKitchenItem();return}if(state.held){result(point?.type==='shipping'||n==='shipping'?ship(state):stash(state));return}if(state.carryingHay){if(point&&['feed','hayRack'].includes(point.type))explore(point);else notify('Leve o feno até um cocho ou devolva ao depósito.');return}if(point?.type==='toolRack'){openToolRack();return}if(state.tool==='mower'&&world.area==='farm'&&(!point||['dogPet','farmPet'].includes(point.type))){
 if(cooperative?.role!=='guest')result(world.cutLawn());
 return
}if(state.tool==='camera'){photography.shoot();return}if(state.tool==='flashlight'){notify(world.toggleFlashlight()?'Lanterna acesa.':'Lanterna apagada.');return}if(point?.type==='pet'){interactWithHerdAnimal(point.data.animalId,point);return}if(point&&(!['dogPet','farmPet'].includes(point.type)||state.tool==='hand')){explore(point);return}if(n==='shipping'){result(ship(state));return}if(n==='well'){state.water=canStats(state).capacity;world.act();notify('Regador reabastecido.');save();hud();return}if(world.area==='farm'||world.area==='homestead')result(useTool(state),state.tool);else notify('Aproxime-se de uma pessoa, porta ou objeto para usar X.')}
function cancelOrRetrieve(){if(world.bathing){world.cancelBath();return}if(sleeping)return;if(interiorEditor?.active){interiorEditor.cancel();return}if(paused()){cancelDialog();return}if(world.inTruck){result(world.togglePickup());return}if(world.stumpSelection){const r=world.cancelStumpMove();notify(r?.message||'O toco ficou em seu lugar.');hud();return}if(world.horseRiding){result(world.toggleHorse());return}if(world.driving){result(world.toggleTractor());return}if(!world.busy&&siloReturn(world.nearby())){result(useChickenSilo(state),'hand');return}if(state.held||state.carryingHay){world.stop();notify(state.held?'X guarda este item na mochila.':'Devolva o feno ao depósito para liberar as mãos.');return}if(!state.inventory?.length){notify('A mochila está vazia.');return}select('hand');result(retrieveNext(state))}
let xHeld=false,xCharged=false,xHoldTimer=null,snowStarted=0,snowHeld=false;
function canShovel(){return !paused()&&!world.driving&&!world.horseRiding&&!state.held&&!state.carryingHay&&state.tool==='snowShovel'&&world.nearby()?.type!=='christmasTree'&&state.season===3&&!world.region.indoors&&cooperative?.role!=='guest'}
function canChargeFieldTool(){const p=world.nearby();return !paused()&&!world.stumpSelection&&!world.busy&&!world.driving&&!world.horseRiding&&!state.held&&!state.carryingHay&&(state.tool==='water'||state.tool==='hoe'&&hoeChargeReady(state))&&['farm','homestead'].includes(world.area)&&(!p||['dogPet','farmPet'].includes(p.type))&&near()!=='well'}
let pickupPress=false;
function beginX(){if(sleeping||xHeld)return;xHeld=true;xCharged=false;
 if(!paused()&&!world.busy&&state.held&&world.nearTruck()){
  pickupPress=true;
  xHoldTimer=setTimeout(()=>{if(xHeld&&pickupPress&&!paused()&&state.held&&world.nearTruck()){xCharged=true;pickupMenu()}},450);
  return
 }if(canShovel()){snowStarted=performance.now();snowHeld=true;xCharged=true;world.activities.shovel(true);return}if(canChargeFieldTool()){document.getElementById('action').classList.add('charging');xHoldTimer=setTimeout(()=>{if(xHeld&&canChargeFieldTool()){xCharged=true;result(state.tool==='hoe'?hoeThree(state):waterThree(state),state.tool)}},450)}else{xCharged=true;use()}}
function endX(cancel=false){if(snowHeld){snowHeld=false;world.activities.shovel(false);{const r=world.activities.finishShovel(!cancel&&performance.now()-snowStarted<280);if(r.changed){award(state,'snow');save();hud()}else if(r.message)notify(r.message)}}clearTimeout(xHoldTimer);
 if(pickupPress){pickupPress=false;const put=xHeld&&!xCharged&&!cancel;xHeld=false;xCharged=false;
  if(put&&!paused()&&state.held)result(stash(state));return
 }
 document.getElementById('action').classList.remove('charging');if(xHeld&&!xCharged&&!cancel&&canChargeFieldTool())use();xHeld=false;xCharged=false}
const resetJoy=mountJoystick($('joystick'),$('stick'),(x,y)=>joy={x,y});function open(id){resetJoy();keys.clear();world.stop();$(id).showModal()}
const photography=mountPhotographyUI({state,world,notify,save,onRecord:()=>{if(cooperative?.role!=='guest')award(state,'photo')},isPaused:paused,selectTool:select,beforeOpen:()=>{resetJoy();keys.clear();world.stop()}});const faunaEncounters=mountFaunaEncounters({state,world,notify,save,isPaused:paused,onDefense:()=>soundscape.bark()});const soundscape=mountSoundscape({state,world,isPaused:paused,save,notify,beforeOpen:()=>{resetJoy();keys.clear();world.stop()}});
const expansion=mountExpansionUI({state,world,notify,save,hud,goArea,playBell:()=>soundscape.bell(),horseConstruction:()=>ruralEconomy.handle({type:'horseCarpenter'}),beforeOpen:()=>{resetJoy();keys.clear();world.stop()}});
const hudCalendar=mountHudCalendar({state,save,beforeOpen:()=>{resetJoy();keys.clear();world.stop()}});
const fieldInventory=mountFieldInventory({state,world,save,hud,notify,selectTool:select,beforeOpen:()=>{endX(true);resetJoy();keys.clear();world.stop()}});
const telescope=mountTelescopeView({state,beforeOpen:()=>{endX(true);resetJoy();keys.clear();world.stop()},onClose:()=>{resetJoy();keys.clear();endX(true)}});

const farmEditor=mountFarmEditor({state,world,beforeOpen(){endX(true);resetJoy();keys.clear();world.stop();$('menu').close()},canEdit:()=>cooperative?.role==='guest'?'O dono da sala organiza as construções da fazenda.':!['farm','homestead'].includes(world.area)?'Volte a uma das suas fazendas para organizar as construções.':(world.driving||world.horseRiding)?'Desmonte antes de organizar a fazenda.':state.held||state.carryingHay?'Guarde o que está carregando antes de organizar a fazenda.':true,onSave(_,property){world.refreshFarmLayout?.();if(world.area==='homestead'&&state.homesteads.selected===property)world.travel('homestead',[state.player.x,state.player.z],true);portalTrigger.reset();save();hud()}});
const organizeFarmButton=document.createElement('button');organizeFarmButton.type='button';organizeFarmButton.id='organizeFarmButton';organizeFarmButton.className='secondary';organizeFarmButton.textContent='Organizar construções';$('menu').insertBefore(organizeFarmButton,$('helpButton'));organizeFarmButton.onclick=()=>farmEditor.open();
const tow=document.createElement('button');tow.className='secondary';tow.textContent='Resgatar caminhonete · perto de você ou na Vila';
$('menu').append(tow);tow.onclick=()=>{$('menu').close();result(world.rescuePickup())};
const recoverAnimals=document.createElement('button');recoverAnimals.type='button';recoverAnimals.className='secondary';recoverAnimals.id='recoverMyBarn';recoverAnimals.textContent='Resgatar meus animais do celeiro';$('menu').insertBefore(recoverAnimals,$('helpButton'));
recoverAnimals.onclick=()=>{if(cooperative?.role!=='solo'){notify('Use este resgate na sua fazenda individual, sem alterar uma sala compartilhada.');return}const r=recoverFarmBarn(state);$('menu').close();notify(r.message);if(r.changed){world.invalidate();soundscape.bell();save();hud()}};
const ruralUtilityDialog=document.createElement('dialog');ruralUtilityDialog.id='ruralUtilityDialog';ruralUtilityDialog.setAttribute('aria-labelledby','ruralUtilityTitle');document.body.append(ruralUtilityDialog);
function openRuralUtility(title,text,buttons){endX(true);resetJoy();keys.clear();world.stop();ruralUtilityDialog.replaceChildren();const close=document.createElement('button');close.type='button';close.className='close';close.setAttribute('aria-label','Fechar');close.textContent='×';close.onclick=()=>ruralUtilityDialog.close();const eyebrow=document.createElement('div');eyebrow.className='dialog-eyebrow';eyebrow.textContent='PAUSA NO CAMPO';const heading=document.createElement('h2');heading.id='ruralUtilityTitle';heading.textContent=title;const note=document.createElement('p');note.style.whiteSpace='pre-line';note.textContent=text;ruralUtilityDialog.append(close,eyebrow,heading,note);for(const option of buttons){const b=document.createElement('button');b.type='button';b.className=option.primary?'primary':'secondary';b.textContent=option.name;if(option.img){const img=document.createElement('img');img.src=option.img+'?v=0.61.24';img.alt='';img.width=88;img.height=60;img.style.cssText='object-fit:contain;border-radius:8px;background:#b7c2a9;flex:0 0 88px';const label=document.createElement('span');label.textContent=option.name;b.replaceChildren(img,label);b.style.cssText='display:flex;align-items:center;gap:10px;text-align:left;width:100%'}b.disabled=!!option.disabled;b.onclick=option.run;ruralUtilityDialog.append(b)}if(!ruralUtilityDialog.open)ruralUtilityDialog.showModal();ruralUtilityDialog.scrollTop=0;ruralUtilityDialog.querySelector('button.primary:not([disabled]),button.secondary:not([disabled])')?.focus({preventScroll:true})}
mountDeveloperTools({state,world,open:openRuralUtility,close:()=>ruralUtilityDialog.close(),save,hud,isSolo:()=>cooperative?.role==='solo'});
const valleyActivities=mountValleyActivities({state,world,open:openRuralUtility,close:()=>ruralUtilityDialog.close(),save,hud,openWardrobe(){characters.open()},isGuest:()=>cooperative?.role==='guest'});
const ruralEconomy=mountRuralEconomy({state,world,open:openRuralUtility,close:()=>ruralUtilityDialog.close(),result,save,hud,profile:()=>characters.open(),album:()=>photography.openAlbum(),onHorseBrush:()=>soundscape.animalCall('horse'),isGuest:()=>cooperative?.role==='guest'});
function openToolRack(focusTool){
 const carried=packedTools(state),owned=TOOLS.filter(id=>ownsTool(state,id));
 openRuralUtility('Prateleira de ferramentas','Escolha quais ferramentas ficam na mochila e na barra inferior.',[
  ...(!ownsTool(state,'mower')?[{name:'Levar cortador de grama · grátis',run(){
    if(cooperative?.role==='guest'||!claimMower(state))return;
    setToolPacked(state,'mower',true);hud();save();openToolRack('mower');
  }}]:[]),
  ...owned.map(id=>{
   const packed=carried.includes(id);
   return {name:(packed?'Guardar ':'Levar ')+names[id],primary:id===focusTool,run(){
    if(world.area!=='toolroom'||!setToolPacked(state,id,!packed))return;
    world.toolModel(state.tool);hud();save();
    openToolRack(id);
   }};
  }),
  {name:'Escolher sementes na prateleira',run(){ruralUtilityDialog.close();fieldInventory.openChest()}}
 ]);
 ruralUtilityDialog.querySelector('button.primary')?.focus();
}
function interactWithHerdAnimal(id,point){
 const animal=animalStatus(state,id);
 if(!animal?.alive||state.held||state.carryingHay)return;
 if(state.tool==='hand'){
  const pet=petAnimal(state,id);
  world.showAnimalHeart(id);
  soundscape.animalCall(animal.species);
  world.act('pet');
  if(pet.changed){if(cooperative?.role!=='guest')award(state,'care');save();hud()}
  return;
 }
 const tool=animal.species==='cow'?'milker':animal.species==='sheep'?'shears':null;
 if(tool&&state.tool===tool){
  const collection=harvestAnimal(state,id);
  if(collection.changed){soundscape.animalCall(animal.species);result({...collection,xpAction:'product'},undefined,point,animal.species==='cow'?'milk':'wool')}
  else if(collection.message)notify(collection.message);
 }
}
const ruralDay=()=>state.year+'-'+state.season+'-'+state.day;
function ruralUses(kind){state.gathered??={};return Math.max(0,Math.min(3,Number(state.gathered[kind+':'+ruralDay()])||0))}
function markRuralUse(kind){state.gathered??={};const key=kind+':'+ruralDay();state.gathered[key]=ruralUses(kind)+1;const old=Object.keys(state.gathered).filter(k=>k.startsWith(kind+':')&&k!==key);if(old.length>12)for(const k of old.slice(0,old.length-12))delete state.gathered[k]}
function openCooler(){const used=ruralUses('toolroom-cooler');openRuralUtility('Bebidas fresquinhas',used>=2?'As bebidas de hoje acabaram. Amanhã tem mais água fresca e limonada.':'Uma pausa à sombra e uma bebida gelada. Há duas porções disponíveis por dia.',[
 {name:'Água fresca · +8 energia',primary:true,disabled:used>=2,run(){drinkFromCooler(8,3)}},
 {name:'Limonada da fazenda · +18 energia',disabled:used>=2,run(){drinkFromCooler(18,6)}}
 ])}
function drinkFromCooler(energy,fatigue){if(world.area!=='toolroom'||ruralUses('toolroom-cooler')>=2)return;markRuralUse('toolroom-cooler');state.stamina=Math.min(maxEnergy(state),state.stamina+energy);state.fatigue=Math.max(0,state.fatigue-fatigue);ruralUtilityDialog.close();world.act('hand');save();hud()}
function openHammock(){const used=ruralUses('farm-hammock'),tooLate=state.minutes>=1530;openRuralUtility('Descanso na rede',tooLate?'Já está tarde. Uma boa noite de sono na cama vai fazer melhor.':used>=3?'Você já aproveitou três descansos na rede hoje. Amanhã ela estará esperando novamente.':'Deite entre as árvores por uma pausa de 30 minutos: +15 de energia e menos cansaço.',[
 {name:'Deitar e descansar',primary:true,disabled:tooLate||used>=3,run(){if(world.area!=='farm'||world.driving||world.busy||ruralUses('farm-hammock')>=3||state.minutes>=1530)return;ruralUtilityDialog.close();if(world.restInHammock?.(6)===false)return;markRuralUse('farm-hammock');state.stamina=Math.min(maxEnergy(state),state.stamina+15);state.fatigue=Math.max(0,state.fatigue-8);if(cooperative?.role!=='guest'){const r=advanceTime(state,Math.min(30,1530-state.minutes));if(r.paid)notify('Coleta concluída. +'+r.paid+' G!')}save();hud()}},
 {name:'Voltar',run(){ruralUtilityDialog.close()}}
 ])}

const whistleButton=document.createElement('button');whistleButton.id='whistleButton';whistleButton.type='button';whistleButton.className='dog-whistle-button';whistleButton.setAttribute('aria-label','Assobiar para chamar o cachorro e o cavalo');whistleButton.title='Chamar cachorro e cavalo (H)';whistleButton.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 11 5 6Q1 9 4 19l5-2m14-6 4-5q4 3 1 13l-5-2" fill="#a87947"/><ellipse cx="16" cy="17" rx="10" ry="11" fill="#c69b62"/><ellipse cx="16" cy="21" rx="6" ry="4" fill="#e1c28b"/><circle cx="12" cy="15" r="1.5" fill="#3b372d"/><circle cx="20" cy="15" r="1.5" fill="#3b372d"/><ellipse cx="16" cy="20" rx="2.2" ry="1.6" fill="#493d2c"/></svg>';const utilityDock=document.createElement('div');utilityDock.className='field-utility-dock';document.body.append(utilityDock);utilityDock.append(document.getElementById('vehicleButton'),whistleButton);let dockTimer;function wakeUtilityDock(){utilityDock.classList.add('is-awake');clearTimeout(dockTimer);dockTimer=setTimeout(()=>utilityDock.classList.remove('is-awake'),1800)}utilityDock.addEventListener('pointerdown',wakeUtilityDock);whistleButton.onclick=()=>{if(paused())return;wakeUtilityDock();world.whistleDog();soundscape.whistle();const dog=state.companion?.name||'Caramelo',horse=world.callHorse();if(horse.changed){save();notify(dog+' e '+horse.name+' ouviram o assobio.')}else if(horse.near)notify(dog+' foi chamado. '+horse.name+' já está aqui.');else if(horse.outside)notify(dog+' foi chamado. Assobie do lado de fora para chamar o cavalo.');else if(horse.otherArea)notify(horse.name+' está em outra área. Assobie onde ele estiver.');else if(horse.blocked)notify(horse.name+' não encontrou caminho. Tente chamá-lo por outro lado.');else if(horse.space)notify(dog+' foi chamado. Vá para um lugar mais aberto para chamar o cavalo.');else notify(dog+' ouviu o assobio.');hud();};
const visitorDialog=document.createElement('dialog');visitorDialog.id='visitorDialog';visitorDialog.innerHTML='<button class="close" aria-label="Fechar visita">×</button><div class="dialog-eyebrow">UMA VISITA DO BOSQUE</div><h2></h2><p></p><button class="primary" id="visitorEscort"></button><button class="secondary" id="visitorObserve">Só observar e deixar em paz</button>';document.body.append(visitorDialog);visitorDialog.querySelector('.close').onclick=()=>visitorDialog.close();
function showVisitor(){const visitor=world.visitorStatus;if(!visitor.active){notify('O visitante já voltou ao bosque.');return}resetJoy();keys.clear();world.stop();visitorDialog.querySelector('h2').textContent=visitor.name+' na fazenda';visitorDialog.querySelector('p').textContent=(state.companion?.name||'Caramelo')+' está em alerta. Você pode observar este visitante ou pedir que o acompanhe de volta ao bosque, sem machucar.';const escort=visitorDialog.querySelector('#visitorEscort');escort.textContent='Pedir a '+(state.companion?.name||'Caramelo')+' para afastar';escort.disabled=visitor.retreating;if(!visitorDialog.open)visitorDialog.showModal()}
visitorDialog.querySelector('#visitorEscort').onclick=()=>{const r=world.dismissVisitor();notify(r.message);if(r.changed){soundscape.bark();save()}visitorDialog.close()};visitorDialog.querySelector('#visitorObserve').onclick=()=>{const r=world.observeVisitor();notify(r.message);if(r.changed)save();visitorDialog.close()};let visitorAlertSerial=0;
const profileMenu=mountProfileMenu({state,beforeOpen:()=>{resetJoy();keys.clear();world.stop()},onApply(profile,{quick}={}){world.setAvatar(profile);hud();save();if(!quick)notify('Perfil salvo.');}});
const cropGlyph=id=>({turnip:'♧',potato:'🥔',cucumber:'🥒',strawberry:'🍓',tomato:'🍅',corn:'🌽',onion:'🧅',pumpkin:'🎃',pineapple:'🍍',sweetpotato:'🍠',carrot:'🥕',eggplant:'🍆',spinach:'❦',winterradish:'♧',kale:'❦',leek:'❦'}[id]||'❦');
function seasonTabs(container,current,choose){$(container).innerHTML=SEASONS.map((name,i)=>'<button type="button" data-season="'+i+'" aria-pressed="'+(i===current)+'">'+name+'</button>').join('');$(container).querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.season)))}
function bag(){fieldInventory.openBag()}
function showSeedShelf(season,show=true){shopSeason=Number.isInteger(season)&&season>=0&&season<4?season:state.season;$('shopTitle').textContent='Sementes · '+SEASONS[shopSeason];$('shopSummary').textContent=state.money+' G disponíveis · Agora é '+SEASONS[state.season]+'.';seasonTabs('shopSeasonTabs',shopSeason,n=>showSeedShelf(n,false));$('shopSeedList').innerHTML=Object.entries(CROPS).filter(([,c])=>c.season===shopSeason).map(([id,c])=>'<div class="market-seed"><div class="seed-packet" aria-hidden="true">'+cropGlyph(id)+'</div><div><strong>'+c.name+'</strong><small>'+c.days+' dias · colheita '+c.price+' G'+(c.regrow?' · rebrota':'')+'</small><small>'+(state.bags[id]||0)+' pacotes na mochila · '+SEASONS[c.season]+'</small></div><button data-buy="'+id+'" '+(state.money<c.bag?'disabled':'')+'>Comprar<br>'+c.bag+' G</button></div>').join('');$('shopSeedList').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const purchase=buy(state,b.dataset.buy);result(purchase);showSeedShelf(shopSeason,false)});if(show)open('seedShop')}
function herd(){const species={cow:'Vaca',sheep:'Ovelha',chicken:'Galinha'};$('animalList').innerHTML=ANIMALS.filter(a=>animalStatus(state,a.id).alive).map(a=>{const status=animalStatus(state,a.id);return '<div class="animal-card"><strong>'+a.name+'</strong><span class="hearts" aria-label="Felicidade '+status.happiness+' de 100">'+'♥'.repeat(status.hearts)+'♡'.repeat(5-status.hearts)+'</span><small>'+(a.kind==='bull'?'Boi':species[a.species])+' · '+(status.petted?'Carinho feito hoje':'Quer carinho')+'</small><span class="feed-state '+(status.hungry?'hungry':'')+'">'+(!status.alive?'Falecido':status.sick?'Doente · '+(6-status.sickDays)+' dias para tratar':status.hungry?'Fome · cocho vazio':'Alimentado hoje')+'</span></div>'}).join('');open('herdDialog')}
$('herdButton').onclick=herd;$('visitMarket').onclick=()=>goArea('market');
$('bagButton').onclick=()=>fieldInventory.openBag();$('menuButton').onclick=()=>{save();organizeFarmButton.disabled=world.area!=='farm'||cooperative?.role==='guest'||world.driving||!!state.held||!!state.carryingHay;organizeFarmButton.title=cooperative?.role==='guest'?'O anfitrião organiza as construções da fazenda':world.area!=='farm'?'Volte para a fazenda para organizar as construções':'Mover e girar construções e a rede';open('menu')};$('resume').onclick=()=>$('menu').close();document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());$('tools').addEventListener('click',event=>{
 const button=event.target.closest('[data-tool]');
 if(button)select(button.dataset.tool);
});
$('action').onpointerdown=e=>{e.preventDefault();$('action').setPointerCapture?.(e.pointerId);beginX()};$('action').onpointerup=e=>{e.preventDefault();endX()};$('action').onpointercancel=()=>endX(true);$('interact').onpointerdown=e=>{e.preventDefault();cancelOrRetrieve()};
$('start').onclick=()=>{helpFromTitle=false;$('welcome').close();save();notify('X pega, guarda e interage. Y cancela ou retira da mochila.')};$('saveButton').onclick=()=>{save();notify(storageOK?'Fazenda salva.':'Use Baixar progresso para salvar.')};$('helpButton').onclick=()=>{$('menu').close();open('welcome')};$('confirmSleep').onclick=()=>{if(cooperative?.role==='guest'){notify('O dono da sala cuida do descanso e da mudança de dia para os dois.');return;}$('sleepDialog').close();sleepTransition.start()};
$('newButton').onclick=()=>{$('menu').close();open('newDialog')};$('confirmNew').onclick=()=>{if(cooperative?.role!=='solo'){notify('Encerre a sala antes de iniciar outra fazenda.');return;}if(newFromTitle){newFromTitle=false;profileReturn='title'}const fresh=freshState(false);fresh.profile={...state.profile};fresh.companion={...state.companion};Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,fresh);migrateAnimalCare(state);migrateBirding(state);migrateHomesteads(state);migrateTransport(state);migrateProfile(state);migrateSeedStorage(state);migrateCultivation(state);migrateFarmLayout(state);recoverTractorOnce(state);restorePickup(state);world.refreshFarmLayout?.();refreshPilotDyes(state.profile);world.rebuild();world.travel('farm',[state.player.x,state.player.z],true);world.setAvatar(state.profile);profileMenu.refresh();fieldInventory.refresh();select('hand');$('newDialog').close();characters.open();notify('Sua nova fazenda está pronta.');save()};
$('exportButton').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(savedState(),null,2)],{type:'application/json'}));a.href=url;a.download='harvestao-progresso.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('importSave').onchange=async e=>{if(cooperative?.role!=='solo'){notify('Encerre a sala antes de importar outra fazenda.');e.target.value='';return;}const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!validSave(data))throw Error();(planned?upgradeTown:prepareSanta7)(data,localStorage,KEY+'-import');data.townSurvey=1;Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,data);state.inventory??=[];migrateAnimalCare(state);migrateBirding(state);migrateHomesteads(state);migrateTransport(state);migrateProfile(state);migrateSeedStorage(state);migrateCultivation(state);migrateFarmLayout(state);recoverTractorOnce(state);restorePickup(state);world.refreshFarmLayout?.();refreshPilotDyes(state.profile);world.rebuild();world.travel(state.region||'farm',[state.player.x,state.player.z],true);world.setAvatar(state.profile);profileMenu.refresh();fieldInventory.refresh();select(normalizeEquippedTool(state));save();$('menu').close();notify('Progresso importado.')}catch{notify('Este arquivo não contém um progresso válido.')}e.target.value=''};
addEventListener('keydown',e=>{if(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(['KeyY','Escape'].includes(e.code)){e.preventDefault();if(!e.repeat)cancelOrRetrieve();return}if((e.code==='Space'||e.code==='Enter')&&e.target instanceof Element&&e.target.closest('button'))return;if(['KeyX','Space','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)beginX();return}if(paused())return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='KeyQ'){const ids=usableTools(state);select(ids[(ids.indexOf(state.tool)+1)%ids.length])}if(e.code==='KeyP')photography.openAlbum();if(e.code==='KeyI')fieldInventory.openBag();if(e.code==='KeyM')$('mapButton').click();if(e.code==='KeyH')$('whistleButton').click();if(e.code.startsWith('Digit')){const digit=Number(e.code.slice(5)),id=usableTools(state)[digit===0?9:digit-1];if(id){if(id==='seed'&&!(state.bags?.[state.seed]>0)){notify('As sementes estão no baú da casa.');return}select(id)}}});
addEventListener('keyup',e=>{keys.delete(e.code);if(['KeyX','Space','KeyE'].includes(e.code))endX()});addEventListener('blur',()=>{endX(true);keys.clear();resetJoy();world.stop();save()});document.addEventListener('visibilitychange',()=>{if(document.hidden){endX(true);keys.clear();resetJoy();world.stop();save()}});addEventListener('pagehide',save);

function showWorldInfo(title,text){const dialog=$('worldInfo');dialog.querySelector('.resident-portrait')?.remove();const portrait=residentPortrait(title);dialog.classList.toggle('has-resident',!!portrait);if(portrait){const host=document.createElement('div');host.innerHTML=portrait;dialog.prepend(host.firstElementChild)}$('worldInfoTitle').textContent=title;$('worldInfoText').textContent=text;open('worldInfo')}
async function goArea(id,spawn){if(travelling)return;endX(true);if(!world.canEnterArea(id)){const message='Estacione o trator longe da porta e desça antes de entrar em uma construção.';notify(message);if($('mapDialog').open)$('mapCurrent').textContent=message;return;}portalTrigger.reset();if(state.carryingHay&&id!=='barn'){document.querySelectorAll('dialog[open]').forEach(d=>d.close());notify('Entregue o feno no cocho ou devolva ao depósito antes de sair.');return;}resetJoy();keys.clear();world.stop();document.querySelectorAll('dialog[open]').forEach(d=>d.close());travelling=true;$('areaLoading').showModal();try{await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));world.travel(id,spawn);context='';hud();save();notify(world.region.label)}catch(error){console.error(error);notify('Não foi possível abrir este lugar. Tente novamente pelo mapa.')}finally{travelling=false;$('areaLoading').close()}}
function walkPortal(point){if(point.data?.homeId){state.residentHome=point.data.homeId;state.residentHomeArea=point.data.returnArea||'valleyTrail';state.residentHomeDoor=point.data.returnSpawn}const route=routeForPortal(state,world.area,point);if(route){state.valleyRoute=route;goArea('valleyTrail',[0,route.entryZ]);return}goArea(point.to,point.spawn)}
function tryAutoPortal(dt){const point=portalTrigger.update({areaKey:world.area+':'+(world.region.portalVisit||0)+':'+(world.region.lotId||''),portals:world.region.portals,player:state.player,dt,enabled:!paused()&&!world.busy&&!world.stumpSelection,allowed:p=>(!state.carryingHay||p.to==='barn')&&world.canUsePortal(p)});if(!point)return false;if(point.data?.lotId)selectLot(state,point.data.lotId);walkPortal(point);return true}
function explore(point){if(['productMachine','chickenSilo'].includes(point.type)){runStation(point);return}if(point.type==='skillResource'){if(cooperative?.role==='guest')return;const r=strikeResource(state,point.data||{});if(r.resourceCleared)world.refreshSkillResources();result(r,state.tool);return}if(point.type==='forgeSkills'){openSkillForge();return}if(point.type==='cookingSkills'){openCooking();return}if(point.type==='kitchenTrash'){notify('Segure um item e aperte X perto da lixeira.');return}if(ruralEconomy.handle(point))return;if(point.type==='snowBall'){if(cooperative?.role==='guest'||!packedTools(state).includes('snowShovel'))return;if(world.activities.resumeSnowball(point.data?.id)){select('snowShovel');snowHeld=true;snowStarted=performance.now();world.activities.shovel(true);save();hud()}return}if(valleyActivities.handle(point))return;if(point.type==='toolRack'){openToolRack();return}if(point.type==='cooler'){openCooler();return}if(point.type==='hammock'){openHammock();return}if(point.type==='farmCustomize'){farmEditor.open(point.data?.id);return}if(point.type==='farmStump'){result(world.beginStumpMove(point.data?.id));hud();return}if(expansion.handle(point))return;const type=point.type,data=point.data||{},day=state.year+'-'+state.season+'-'+state.day;if(type==='portal'){if(!world.canUsePortal(point)){notify('Afaste o trator da porta e desça antes de entrar.');return;}if(point.data?.lotId)selectLot(state,point.data.lotId);walkPortal(point);return}if(type==='well'){state.water=canStats(state).capacity;save();hud();notify('Regador reabastecido.');return}if(type==='shipping'){result(ship(state));return}if(type==='sleep'){open('sleepDialog');return}if(type==='seedShelf'){showSeedShelf(data.season);return}if(type==='storage'){fieldInventory.openChest();return}if(type==='shop'){fieldInventory.openBag();return}if(type==='telescope'){telescope.open();return}if(type==='television'){showWorldInfo('Previsão do tempo',state.season===3?'Inverno no vale: neve nos campos e noites frias. Cuide dos animais e prepare as sementes da primavera.':state.weather==='rain'?'Chuva na região durante o dia. A terra fica molhada e suas plantações recebem água da chuva.':'Céu aberto no vale. Regue os canteiros e aproveite o tempo para passear e fotografar as aves.');return}if(type==='nightVisitor'){showVisitor();return}if(type==='farmPet'){if(state.tool==='hand'){const pet=world.petFarmAnimal(data.petId);if(pet.changed){soundscape.animalCall(data.petId);save();hud()}}return}if(type==='dogPet'){if(world.visitorStatus.active){showVisitor();return}if(world.petDog()){soundscape.bark();save()}return}if(type==='eggs'){if(state.tool==='hand')result(collectEgg(state,propertyKey(state,world.area),data.animalId),'hand',point,'egg');return}if(type==='spring'){state.stamina=Math.min(maxEnergy(state),state.stamina+20);state.fatigue=Math.max(0,state.fatigue-10);save();hud();showWorldInfo('Águas termais','Você descansou nas águas mornas. Sua energia foi renovada.');return}if(type==='hayRack'&&state.carryingHay){openRuralUtility('Porção de feno','Você ainda está carregando o feno. Leve ao cocho de um animal ou escolha devolver ao depósito.',[{name:'Continuar carregando',primary:true,run:()=>ruralUtilityDialog.close()},{name:'Devolver o feno',run:()=>{ruralUtilityDialog.close();result(returnHay(state),'hand')}}]);return}if(type==='pet'){interactWithHerdAnimal(data.animalId,point);return}if(type==='hayRack'||type==='feed'){const pickingHay=type==='hayRack'&&!state.carryingHay;const care=type==='hayRack'?(pickingHay?pickHay(state):returnHay(state)):feedAnimal(state,data.animalId);result(care,care.changed?(type==='hayRack'?'hand':'feed'):null,point,pickingHay?'hay':undefined);return}if(type==='gather'){if(!state.finds||typeof state.finds!=='object'||Array.isArray(state.finds))state.finds={};if(!state.gathered||typeof state.gathered!=='object'||Array.isArray(state.gathered))state.gathered={};const name=type==='eggs'?'Ovos do celeiro':data.name||'Achado',key=world.area+':'+name;if(state.gathered[key]===day){notify('Você já recolheu isso hoje. Volte amanhã.');return}state.gathered[key]=day;state.finds[name]=(Number.isFinite(state.finds[name])?state.finds[name]:0)+1;result({changed:true,xpAction:'forage',message:name+' guardado na mochila.'},'hand',point,'forage');return}if(type==='fish'){showWorldInfo('Peixes do litoral','Os cardumes passam por baixo do píer e acompanham a maré. O pescador conhece os melhores horários da costa.');return}showWorldInfo(data.name||point.label,data.text||'Um pequeno detalhe da vida neste lugar.')}
mountValleyMap({state,world,paused,stop(){endX(true);resetJoy();keys.clear();world.stop()}});
function refreshCooperative({restore=false,full=false,rebuildArea=false}={}){
 world.refreshFarmLayout?.();
 if(full){refreshPilotDyes(state.profile);world.cancelVehicleControl?.();world.travel(restore?(state.region||'farm'):'farm',[state.player.x,state.player.z],true);world.setAvatar(state.profile);profileMenu.refresh()}
 else if(rebuildArea&&world.area!=='farm')world.travel(world.area,[state.player.x,state.player.z],true);
 world.rebuild();world.refreshVehicle();world.toolModel(state.tool);hud();fieldInventory.refresh();context='';
}
let charactersReturn="";
const characters=mountCharacters({state,world,save,beforeOpen(){endX(true);resetJoy();keys.clear();world.stop()},onReturn(where){if(where==="title")titleScreen.open();if(where==="room")cooperative.open();},openDetails(where){charactersReturn=where;profileReturn="characters";profileMenu.open(false,"details");}});
cooperative=mountCooperative({state,world,notify,writeLocal,refresh:refreshCooperative,beforeOpen(){endX(true);resetJoy();keys.clear();world.stop()},onProfile(){characters.open('room')}});
document.getElementById('profileMenu').addEventListener('close',()=>{const destination=profileReturn;profileReturn='';if(destination==='characters')characters.open(charactersReturn);else if(destination==='room')cooperative.open();else if(destination==='title')titleScreen.open()});
cooperative.menu.element.addEventListener('close',()=>{const reason=cooperative.menu.element.dataset.closeReason;if(roomsFromTitle&&reason==='back'){roomsFromTitle=false;titleScreen.open()}else if(reason==='play')roomsFromTitle=false});
titleScreen=mountTitleScreen({build:'0.62.12',hasProgress,beforeOpen(){endX(true);resetJoy();keys.clear();world.stop()},onPlay(){if(cooperative.blocked){roomsFromTitle=true;titleScreen.close();cooperative.open();return}titleScreen.close()},onNew(){if(cooperative.role!=='solo'){notify('Encerre a sala antes de iniciar outra fazenda.');return}newFromTitle=true;titleScreen.close();open('newDialog')},onProfile(){titleScreen.close();characters.open('title')},onMultiplayer(){roomsFromTitle=true;titleScreen.close();cooperative.open()},onHelp(){helpFromTitle=true;titleScreen.close();open('welcome')}});
$('newDialog').addEventListener('close',()=>{if(newFromTitle){newFromTitle=false;titleScreen.open()}});
$('welcome').addEventListener('close',()=>{if(helpFromTitle){helpFromTitle=false;titleScreen.open()}});
const sleepTransition=mountSleepTransition({world,state,advance(){rest();clock=0},save,hud,audio:soundscape,beforeOpen(){endX(true);resetJoy();keys.clear();world.stop();sleeping=true}});
let last=performance.now(),rideDistance=0;
function frame(now){const elapsed=now-last,dt=Math.min(.05,elapsed/1000);last=now;if(document.hidden){requestAnimationFrame(frame);return}const wasSleeping=sleeping;sleepTransition.update(dt);sleeping=sleepTransition.active;if(wasSleeping&&!sleeping&&state.gathered?.['animal-health-notice']){const notice=state.gathered['animal-health-notice'];state.gathered['animal-health-notice']='';openRuralUtility('Cuidados do rebanho',notice,[{name:'Ver animais e cuidados',primary:true,run(){ruralUtilityDialog.close();herd()}},{name:'Continuar',run(){ruralUtilityDialog.close()}}]);save()}const isPaused=paused();if(!isPaused)world.observeFrame(elapsed);let moving=false;
 if(!isPaused){let x=joy.x,y=joy.y;if(keys.has('KeyA')||keys.has('ArrowLeft'))x-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))x+=1;if(keys.has('KeyW')||keys.has('ArrowUp'))y-=1;if(keys.has('KeyS')||keys.has('ArrowDown'))y+=1;const length=Math.hypot(x,y);if(length>1){x/=length;y/=length}const px=state.player.x,pz=state.player.z;moving=world.move(x,y,dt);if(moving&&!world.inTruck&&cooperative?.role!=='guest'&&(world.driving||world.horseRiding&&world.horseCartAttached)){const notice=moveVehicleWear(state,world.driving?'tractor':'cart',Math.hypot(state.player.x-px,state.player.z-pz));if(notice)notify(notice);const kind=world.driving?'tractor':'cart';if(vehicleBreakdownNotice(state,kind)){showVehicleBreakdown(kind);requestAnimationFrame(frame);return}}if(moving&&world.horseRiding&&cooperative?.role!=='guest'){rideDistance+=Math.hypot(state.player.x-px,state.player.z-pz);if(rideDistance>=28){rideDistance-=28;award(state,'ride');save();hud()}}if(tryAutoPortal(dt)){requestAnimationFrame(frame);return}if(cooperative?.role!=='guest'&&!world.region.indoors)clock+=dt;saveClock+=dt;
 if(cooperative?.role!=='guest'&&clock>=10){clock-=10;const result=advanceTime(state,10);if(result.paid)notify('Coleta concluída. +'+result.paid+' G!');if(result.exhausted){sleepTransition.start()}hud()}if(saveClock>=5){saveClock=0;save()}
 const point=world.nearby(),n=near(),facingTile=['farm','homestead'].includes(world.area)?frontTile(state):null,tile=!state.held&&state.tool==='hand'&&['farm','homestead'].includes(world.area)?harvestTarget(state,facingTile??null)||facingTile:facingTile,station=stationAction(state,point),returnFeed=siloReturn(point);let message=world.inTruck?'X caçamba · Y descer · direção oposta para ré':world.nearTruck()?(state.held?'X guardar · segure X para abrir a caçamba':'X caminhonete · dirigir ou carregar'):world.stumpSelection?'X colocar o toco à frente · Y cancelar':world.horseRiding?'Direção contrária para dar ré · X carroça · Y desmontar':world.driving?'X roçadeira · Y descer · H chama cachorro e cavalo':station?'X '+station.label+(state.held?'':' · toque no objeto para mover'):state.held?(returnFeed?'X guardar ração · Y devolver à caixa':point?.type==='feed'&&world.area==='coop'&&['chickenFeed','corn'].includes(state.held)?'X encher o comedouro':point?.type==='kitchenTrash'?'X descartar '+ITEMS[state.held].name:point?.type==='shipping'||n==='shipping'?'X entregar '+ITEMS[state.held].name:'X guardar '+ITEMS[state.held].name+' na mochila'):state.tool==='flashlight'?'X acende ou apaga a lanterna':state.tool==='camera'?'X fotografa · P abre o registro':point?point.label+' · X para interagir':state.tool==='water'?'Toque X para regar · Segure X para molhar três quadrados':tile?.crop?CROPS[tile.crop].name+' · '+(tile.age>=CROPS[tile.crop].days?'X colher':tile.wet?'Terra molhada':'Precisa de água'):'X usar · Y retirar da mochila';
 if(world.bathing)message='Relaxando na cachoeira · Y para sair';if(message!==context){context=message;$('context').textContent=message;$('interactLabel').textContent=world.bathing?'Sair':world.stumpSelection?'Cancelar':world.horseRiding?'Desmontar':world.driving?'Descer':returnFeed?'Devolver':state.held?'Cancelar':'Retirar';$('actionLabel').textContent=world.stumpSelection?'Colocar':world.horseRiding?'Carroça':world.inTruck||world.nearTruck()?'Picape':world.driving?'Roçadeira':station?station.label:state.held?(point?.type==='feed'&&world.area==='coop'&&['chickenFeed','corn'].includes(state.held)?'Alimentar':point?.type==='kitchenTrash'?'Descartar':point?.type==='shipping'||n==='shipping'?'Entregar':'Guardar'):state.tool==='flashlight'?'Lanterna':state.tool==='camera'?'Fotografar':['dogPet','farmPet'].includes(point?.type)&&state.tool==='hand'?'Carinho':point?.type==='portal'?'Entrar':point?.type==='horse'&&state.tool==='hand'?'Montar':point?'Interagir':state.tool==='hand'?'Pegar':'Usar'}
 }const herdTick=cooperative?.role!=='guest'&&(!isPaused||expansion.allowsHerdMotion||cooperative?.ready);if(isPaused&&herdTick)world.refreshVehicle();if(herdTick&&advanceHerd(state,dt)){if(['barn','coop'].includes(world.area))world.travel(world.area,[state.player.x,state.player.z],true);save();hud()}cooperative?.tick(dt,moving);world.update(sleeping?dt:isPaused?0:dt,moving);const visitor=world.visitorStatus;if(!isPaused&&visitor.alertSerial!==visitorAlertSerial){visitorAlertSerial=visitor.alertSerial;if(visitor.active){soundscape.bark();notify((state.companion?.name||'Caramelo')+' avistou '+(visitor.species==='fox'?'uma raposa':'um ouriço')+'! Use X perto do cachorro ou do visitante para escolher como agir.');save()}}photography.update(isPaused?0:dt);faunaEncounters.update(isPaused?0:dt);soundscape.update(isPaused?0:dt);expansion.update();hudCalendar.update();requestAnimationFrame(frame)}
hud();if(recoveredTractor)save();requestAnimationFrame(frame);if(copiedOriginal)notify('Fazenda original carregada. O progresso daqui fica em Santa Cruz.');else titleScreen.open();
interiorEditor=mountInteriorEditor({world,state,canvas:$('farm'),canEdit:()=>!paused()&&cooperative?.role!=='guest'&&!state.held&&!state.carryingHay,save,beforeEdit(){endX(true);resetJoy();keys.clear();world.stop()}});
let signPress=null;$('farm').addEventListener('pointerdown',e=>{signPress={x:e.clientX,y:e.clientY,at:performance.now()}});$('farm').addEventListener('pointerup',e=>{if(paused()||!signPress||Math.hypot(e.clientX-signPress.x,e.clientY-signPress.y)>8)return;const editFurniture=e.shiftKey||performance.now()-signPress.at>=500;signPress=null;const kitchen=world.pickKitchen(e.clientX,e.clientY);if(kitchen){explore(kitchen);return}if(!editFurniture){const bed=world.pickBed(e.clientX,e.clientY);if(bed){if(world.busy)return;explore(bed);return}}if(interiorEditor.pick(e.clientX,e.clientY))return;const point=world.pickSign(e.clientX,e.clientY);if(point)explore(point)});

function openSkills(){
 const p=skillState(state),level=playerLevel(state),can=canStats(state);
 const xp=level===99?'Nível máximo':(p.xp-xpForLevel(level))+' / '+(xpForLevel(level+1)-xpForLevel(level))+' XP até o próximo nível';
 const details=['Nível '+level+' · '+xp+' · '+maxEnergy(state)+' de energia máxima','Regador: '+p.watering+' quadrados · carga de '+can.width,'Enxada: '+practiceCount(state,'till')+' quadrados · '+(hoeChargeReady(state)?'carga liberada':'libera carga com 12'),'Martelo: '+practiceCount(state,'hammer')+' golpes úteis · '+AXES[axeGrade(state)].name+': '+practiceCount(state,'axe')+' usos','Montaria: '+practiceCount(state,'ride')+' trechos · Oficina: '+practiceCount(state,'workshop')+' serviços','Queijo: '+practiceCount(state,'cheese')+' · Maionese: '+practiceCount(state,'mayo')];
 openRuralUtility('Habilidades do jogador',details.join('\n'),[{name:'Ver caderno de receitas',run:()=>openCooking(false)},{name:'Voltar',run:()=>{ruralUtilityDialog.close();open('menu')}}]);
}
function openSkillForge(){
 const p=skillState(state),can=canStats(state),next=CANS[p.can+1],axe=AXES[axeGrade(state)],nextAxe=AXES[axeGrade(state)+1],axeUses=practiceCount(state,'axe');
 const text=can.name+' · '+p.watering+' quadrados regados. Você tem '+stoneCount(state)+' pedra(s) de forja. Quebre pedras com o martelo para encontrar mais.\n'+axe.name+' · '+axeUses+' usos. Troncos grandes: machado de cobre ou melhor e '+LARGE_STUMP_PRACTICE+' usos.';
 const buttons=next?[{
 name:next.name+' · '+next.stone+' pedra(s) · '+next.practice+' quadrados de prática',
 disabled:cooperative?.role==='guest'||toolBlocked(state,'water')||p.watering<next.practice||stoneCount(state)<next.stone,
 primary:true,run(){if(cooperative?.role==='guest')return;ruralUtilityDialog.close();result(forgeCan(state))}
 }]:[{name:'Regador na última melhoria',disabled:true,run(){}}];
 if(nextAxe){buttons.push({
 name:nextAxe.name+' · '+nextAxe.cost+' G · '+nextAxe.stone+' pedra(s) · '+nextAxe.practice+' usos',
 disabled:cooperative?.role==='guest'||toolBlocked(state,'axe')||axeUses<nextAxe.practice||stoneCount(state)<nextAxe.stone||state.money<nextAxe.cost,
 run(){if(cooperative?.role==='guest')return;ruralUtilityDialog.close();const upgrade=forgeAxe(state);if(upgrade.changed&&state.tool==='axe')world.toolModel('axe');result(upgrade)}
 });}
 for(const [id,name] of Object.entries(WEAR_TOOLS)){const condition=toolCondition(state,id);if(condition>=1000)continue;const broken=!!p.broken?.[id],price=toolPrice(state,id);buttons.push({name:(broken?'Comprar ':'Reformar ')+name.toLowerCase()+' · '+price+' G',disabled:cooperative?.role==='guest'||state.money<price,run(){if(cooperative?.role==='guest')return;ruralUtilityDialog.close();result(restoreTool(state,id))}})}
 openRuralUtility('Ferraria do Miguel',text,buttons);
}
function throwKitchenItem(){
 if(cooperative?.role==='guest')return;
 const item=ITEMS[state.held],outcome=discardKitchenItem(state,item?.name);
 if(outcome.changed){world.trashBounce();soundscape.shippingDrop()}
 result(outcome,outcome.changed?'hand':undefined);
}
function openCooking(cook=true){
 const canUse=cook&&cooperative?.role!=='guest';
 const buttons=Object.entries(RECIPES).map(([id,recipe])=>{
  const details=recipe.ingredients.map(k=>ITEMS[k].name).join(' + ');
  return {name:recipe.name+' · '+details,disabled:!canUse||!canCook(state,id),run(){
   if(cooperative?.role==='guest'||!['house','homesteadHouse'].includes(world.area))return;
   if(id!=='boiledEgg'){ruralUtilityDialog.close();result(cookRecipe(state,id),'hand');return}
   playEggCooking(ruralUtilityDialog,(timing)=>{
    const dish=cookRecipe(state,id,timing);
    if(dish.changed){award(state,dish.xpAction);save();hud()}
    return dish;
   });
  }};
 });
 buttons.push({name:cook?'Fechar':'Voltar às habilidades',run(){ruralUtilityDialog.close();if(!cook)openSkills()}});
 openRuralUtility(cook?'Cozinha da fazenda':'Caderno de receitas',cook?'Coloque os ingredientes na mochila e deixe as mãos livres. Escolha uma receita. A prática melhora o próximo prato.':'A qualidade é treinada receita por receita. Cozinhe no fogão de casa.',buttons);
}
$('skillsButton').onclick=()=>{$('menu').close();openSkills()};

function showVehicleBreakdown(kind){
 const isTractor=kind==='tractor',vehicle=isTractor?'trator':'carroça';
 if(isTractor&&world.driving)world.toggleTractor();
 if(!isTractor&&world.horseCartAttached)world.toggleHorseCart();
 const close=()=>ruralUtilityDialog.close();
 openRuralUtility('Pane '+(isTractor?'no trator':'na carroça'),(isTractor?'O ':'A ')+vehicle+' quebrou no caminho. Chame o mecânico ou passe na oficina mecânica da Vila Santa Cruz.',[
  {name:'Chamar o mecânico',primary:true,run(){requestVehicleTow(state,kind);save();openRuralUtility('Mecânico · Oficina Mecânica','Ô, quebrou mesmo. Eu vou cuidar do resgate. Passa lá na oficina pra gente acertar o conserto.',[{name:'Pode deixar',primary:true,run:close}])}},
  {name:'Ir à oficina depois',run:close}
 ]);
 save();hud();
}
