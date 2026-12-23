import {LIVESTOCK as ANIMALS,animalStatus} from './animal-care.js?v=0.61.11';
import {RECIPES,DISH_LABELS,canStats,waterEffort,addForgeStone,maxEnergy,hoeChargeReady,PRODUCT_GRADES,toolBlocked} from './player-skills.js?v=3';
import {snowCovered} from './snow-rules.js?v=0.60.18';
import {farmPoint,farmObject} from './farm-customization.js?v=0.61.0';
import {MAIN_FIELD,LEGACY_FIELD,MAIN_PLOT_COUNT,LEGACY_PLOT_COUNT,fieldForState,migrateCultivation,canCultivate} from './cultivation-layout.js?v=0.61.0';
export const CROPS={
 turnip:{name:'Nabo',days:4,price:60,bag:120,season:0,regrow:0},
 potato:{name:'Batata',days:7,price:80,bag:150,season:0,regrow:0},
 cucumber:{name:'Pepino',days:9,price:60,bag:200,season:0,regrow:5},
 strawberry:{name:'Morango',days:8,price:30,bag:150,season:0,regrow:2},
 tomato:{name:'Tomate',days:9,price:60,bag:200,season:1,regrow:3},
 corn:{name:'Milho',days:14,price:100,bag:300,season:1,regrow:3},
 onion:{name:'Cebola',days:7,price:80,bag:150,season:1,regrow:0},
 pumpkin:{name:'Abóbora',days:14,price:250,bag:400,season:1,regrow:0},
 pineapple:{name:'Abacaxi',days:20,price:350,bag:800,season:1,regrow:5},
 sweetpotato:{name:'Batata-doce',days:5,price:120,bag:300,season:2,regrow:3},
 carrot:{name:'Cenoura',days:7,price:120,bag:300,season:2,regrow:0},
 eggplant:{name:'Berinjela',days:9,price:80,bag:120,season:2,regrow:3},
 spinach:{name:'Espinafre',days:5,price:80,bag:160,season:2,regrow:0},
 winterradish:{name:'Rabanete de inverno',days:6,price:90,bag:180,season:3,regrow:0},
 kale:{name:'Couve',days:8,price:100,bag:240,season:3,regrow:3},
 leek:{name:'Alho-poró',days:10,price:150,bag:300,season:3,regrow:0}
};
export const ITEMS={burntEgg:{name:'Ovo queimado',price:0,kind:'food',icon:'⚫'},chickenFeed:{name:'Ração para galinhas',price:0,kind:'supply',icon:'🌾'},...CROPS,...Object.fromEntries(Object.entries(RECIPES).flatMap(([id,r])=>[1,2,3,4].map(q=>['dish:'+id+':'+q,{name:r.name+' · '+DISH_LABELS[q],kind:'food',price:40+q*24+r.difficulty,icon:'🍲'}]))),...Object.fromEntries(Object.entries(CROPS).map(([id,c])=>['seeds:'+id,{name:'Sementes de '+c.name,price:Math.floor(c.bag/2),kind:'seed',cropId:id,icon:'🌱'}])),egg:{name:'Ovo',price:50,kind:'animal',icon:'🥚'},milk:{name:'Leite',price:130,kind:'animal',icon:'🥛'},wool:{name:'Lã',price:350,kind:'animal',icon:'🧶'},cheese:{name:'Queijo',price:220,kind:'animal',icon:'🧀'},mayo:{name:'Maionese',price:100,kind:'animal',icon:'🫙'},...Object.fromEntries([['cheese','Queijo',220,'🧀'],['mayo','Maionese',100,'🫙']].flatMap(([id,name,price,icon])=>[1,2].map(q=>[id+':quality:'+q,{name:name+' · '+PRODUCT_GRADES[q],kind:'animal',price:Math.round(price*(1+q*.08)),icon}])))};
export const itemInfo=id=>typeof id==='string'&&Object.hasOwn(ITEMS,id)?ITEMS[id]:null;
const isItem=id=>itemInfo(id)!==null;
export const SEASONS=['Primavera','Verão','Outono','Inverno'];
const isCrop=id=>typeof id==='string'&&Object.hasOwn(CROPS,id);
export function cropsForSeason(season){return Object.entries(CROPS).filter(([,crop])=>crop.season===season)}
export {TOOLS} from './tool-loadout.js?v=0.61.0';
export {TILE} from './cultivation-layout.js?v=0.61.0';
import {TILE} from './cultivation-layout.js?v=0.61.0';
export const FIELD=LEGACY_FIELD;
export function freshState(demo=true){const plots=[];for(let z=0;z<FIELD.rows;z++)for(let x=0;x<FIELD.cols;x++){let p={x,z,tilled:false,wet:false,crop:null,age:0,obstacle:null};if(demo&&x<3&&z<3){p.tilled=true;p.crop='turnip';p.age=4}if(demo&&x>=4&&x<7&&z<3){p.tilled=true;p.crop='strawberry';p.age=8}if(demo&&x<3&&z>=4&&z<7){p.tilled=true;p.crop='potato';p.age=3}if(x>7||z>8){const r=(x*13+z*7)%9;p.obstacle=r<2?'weed':r===3?'stone':r===5?'branch':null}plots.push(p)}const state={version:2,day:1,season:0,year:1,minutes:360,money:300,stamina:100,fatigue:0,water:100,seed:'turnip',seedStorageVersion:1,seedChest:{turnip:2,potato:1,strawberry:1},bags:{},tool:'hand',player:{x:-.8,z:1.6,angle:Math.PI},held:null,inventory:[],shipping:0,earned:0,lumber:0,weather:'sun',plots,demo};migrateCultivation(state);return state;}
export function tileAt(s,x,z){migrateCultivation(s);const f=fieldForState(s),ix=Math.round((x-f.x)/TILE),iz=Math.round((z-f.z)/TILE);if(ix<0||iz<0||ix>=f.cols||iz>=f.rows)return undefined;const p=s.plots[iz*f.cols+ix];return canCultivate(s,p)?p:undefined}
export function frontTile(s){const p=s.player;return tileAt(s,p.x+Math.sin(p.angle)*TILE*.9,p.z+Math.cos(p.angle)*TILE*.9)}
// Only hand harvest gets forgiving reach; tools still require their facing tile.
export const HARVEST_REACH=TILE*1.13;
const ripeCrop=p=>isCrop(p?.crop)&&p.age>=CROPS[p.crop].days;
export function harvestTarget(s,front=frontTile(s)){
 const f=fieldForState(s),player=s.player,fx=Math.sin(player.angle),fz=Math.cos(player.angle);
 const distance2=p=>(f.x+p.x*TILE-player.x)**2+(f.z+p.z*TILE-player.z)**2;
 if((ripeCrop(front)||front?.obstacle==='weed')&&distance2(front)<=HARVEST_REACH**2)return front;
 const minX=Math.max(0,Math.ceil((player.x-HARVEST_REACH-f.x)/TILE)),maxX=Math.min(f.cols-1,Math.floor((player.x+HARVEST_REACH-f.x)/TILE));
 const minZ=Math.max(0,Math.ceil((player.z-HARVEST_REACH-f.z)/TILE)),maxZ=Math.min(f.rows-1,Math.floor((player.z+HARVEST_REACH-f.z)/TILE));
 let best=null,score=Infinity;
 for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
  const p=s.plots[z*f.cols+x];if(!ripeCrop(p))continue;
  const d2=distance2(p);if(d2>HARVEST_REACH**2)continue;
  const forward=(f.x+x*TILE-player.x)*fx+(f.z+z*TILE-player.z)*fz;
  const cost=d2-.36*forward;
  if(cost<score&&canCultivate(s,p)){best=p;score=cost}
 }
 return best;
}
export function cropBlocksPassage(p,dx,dz,{mounted=false,cutting=false}={}){
 if(p.obstacle&&!(cutting&&p.obstacle==='weed'))return Math.abs(dx)<.44&&Math.abs(dz)<.44;
 if(!isCrop(p.crop)||p.age<CROPS[p.crop].days*.5)return false;
 if(mounted)return Math.abs(dx)<.44&&Math.abs(dz)<.44;
 const growth=Math.min(1,p.age/CROPS[p.crop].days),radius=.17+(growth-.5)*.20;
 return dx*dx+dz*dz<radius*radius;
}
export function spend(s,cost=2){s.stamina=Math.max(0,s.stamina-cost);if(s.stamina===0)s.fatigue=Math.min(100,s.fatigue+cost*2)}
export function useTool(s){migrateSeedStorage(s);if(s.held)return {message:'Guarde a colheita na mochila para usar ferramentas.'};if(s.fatigue>=80)return {message:'Você está exausto. Volte para casa e durma.'};const p=frontTile(s),tool=s.tool;if(tool==='hand')return pick(s);if(toolBlocked(s,tool))return {message:'Leve esta ferramenta à ferraria do Miguel.'};if(tool==='seed'){if(!isCrop(s.seed))return {message:'Retire um saco de sementes do baú dentro de casa.'};const crop=CROPS[s.seed];if(crop.season!==s.season)return {message:`${crop.name} só pode ser plantado em ${SEASONS[crop.season].toLowerCase()}. Agora é ${SEASONS[s.season]?.toLowerCase()||'outra estação'}. Guarde as sementes para a estação certa.`};if(!(s.bags?.[s.seed]>0))return {message:'Sem sementes equipadas. Retire um saco no baú dentro de casa.'};const center=tileAt(s,s.player.x,s.player.z);if(!center)return {message:'Entre na área de plantio para semear.'};const plots=s.plots.filter(q=>Math.abs(q.x-center.x)<=1&&Math.abs(q.z-center.z)<=1&&q.tilled&&!q.crop&&!q.obstacle&&canCultivate(s,q)&&!snowCovered(s,q));if(!plots.length)return {message:'Prepare primeiro a terra em volta de você.'};plots.forEach(q=>{q.crop=s.seed;q.age=0});s.inventory.splice(s.inventory.indexOf('seeds:'+s.seed),1);syncSeedPacks(s);spend(s);return {changed:true,effect:'seed',xpAction:'sow',xpCount:plots.length,message:`${plots.length} sementes de ${crop.name.toLowerCase()} plantadas.`}}if(!p)return {message:'Vire-se para a área de cultivo.'};if(tool==='hoe'&&snowCovered(s,p))return {message:'Retire a neve com a pá antes de trabalhar a terra.'};if(tool==='hoe'){if(p.crop||p.obstacle)return {message:'Limpe este quadrado antes de preparar a terra.'};if(p.tilled)return {message:'Esta terra já está preparada.'};p.tilled=true;spend(s);return {changed:true,effect:'dust',xpAction:'till',message:'Terra preparada.'}}if(tool==='water'){if(s.water<=0)return {message:'Regador vazio. Reabasteça no poço.'};if(!p.tilled&&!snowCovered(s,p))return {message:'Prepare a terra antes de regar.'};if(p.wet)return {message:'Este quadrado já está molhado.'};p.wet=true;s.water--;spend(s,waterEffort(s,1));return {changed:true,effect:'water',xpAction:'water',message:'Terra regada.'}}if(tool==='sickle'){if(p.obstacle==='weed'){p.obstacle=null;spend(s);return {changed:true,effect:'leaf',xpAction:'sickle',message:'Erva removida.'}}if(p.crop){p.crop=null;p.age=0;spend(s);return {changed:true,effect:'leaf',xpAction:'sickle',message:'Plantação cortada.'}}}if(tool==='axe'&&p.obstacle==='branch'){p.obstacle=null;s.lumber++;spend(s);return {changed:true,effect:'dust',xpAction:'axe',message:'+1 madeira.'}}if(tool==='hammer'&&(p.obstacle==='stone'||(p.tilled&&!p.crop))){const stone=p.obstacle==='stone';p.obstacle=null;p.tilled=false;p.wet=false;spend(s);if(stone)addForgeStone(s);return {changed:true,effect:'dust',xpAction:stone?'hammer':'clear',message:stone?'Você encontrou uma pedra de forja.':'Terreno limpo.'}}return {message:'Esta ferramenta não tem efeito aqui.'};}
export function pick(s){if(s.held)return {message:'Guarde na mochila ou leve à caixa de vendas.'};const front=frontTile(s),p=harvestTarget(s,front);if(ripeCrop(p)){s.held=p.crop;const c=CROPS[p.crop];if(c.regrow)p.age=c.days-c.regrow;else{p.crop=null;p.age=0}return {changed:true,xpAction:'harvest',harvestPlot:{x:p.x,z:p.z},message:'Colheita nas mãos. Leve até a caixa de vendas.'}}if(p?.obstacle==='weed'){p.obstacle=null;return {changed:true,message:'Erva retirada.'}}return {message:front?.crop?'Ainda está crescendo. Regue uma vez por dia.':'Nada para pegar à sua frente.'};}
export function ship(s){if(!s.held)return {message:s.shipping?`${s.shipping} G aguardando a coleta das 17h.`:'Pegue uma colheita e traga até esta caixa.'};if(s.held==='burntEgg')return {changed:false,message:'Descarte o ovo queimado na lixeira da cozinha.'};const item=itemInfo(s.held);if(!item)return {changed:false,message:'Este item não pode ser vendido.'};s.shipping+=item.price;s.held=null;return {changed:true,shipped:true,xpAction:'ship',message:'Entrega guardada. Pagamento na coleta das 17h.'}}
export function collect(s){if(!s.shipping)return 0;const amount=s.shipping;s.money+=amount;s.earned+=amount;s.shipping=0;return amount}
export function advanceTime(s,minutes){const before=s.minutes;s.minutes+=minutes;let paid=before<1020&&s.minutes>=1020?collect(s):0;return {paid,exhausted:s.minutes>=1560};}
import {growLawn} from './lawn.js';
export function sleep(s){growLawn(s);migrateCultivation(s);const allPlots=[...new Set([s.plots,s.homePlots,...Object.values(s.homesteads?.lots||{}).map(p=>p.plots)].filter(p=>Array.isArray(p)&&(p.length===LEGACY_PLOT_COUNT||p.length===MAIN_PLOT_COUNT)))].flat();const paid=collect(s);allPlots.forEach(p=>{if(p.crop&&(p.wet||s.weather==='rain'))p.age=Math.min(CROPS[p.crop].days,p.age+1);p.wet=false});s.day++;if(s.day>30){s.day=1;s.season=(s.season+1)%4;if(!s.season)s.year++;allPlots.forEach(p=>{p.crop=null;p.age=0})}s.minutes=360;s.stamina=maxEnergy(s);s.fatigue=0;s.weather=s.day%6===0?'rain':'sun';if(s.weather==='rain')allPlots.forEach(p=>p.wet=p.tilled);s.player={...farmPoint(s,'house',0,4.2),angle:farmObject(s,'house').angle};return paid;}
export function buy(s,id){if(!isCrop(id))return {message:'Esta semente não está disponível.'};migrateSeedStorage(s);const c=CROPS[id];if(s.money<c.bag)return {message:'Dinheiro insuficiente.'};if(s.inventory.length>=BAG_CAPACITY)return {message:'Mochila cheia. Guarde alguns itens antes de comprar.'};s.money-=c.bag;s.inventory.push('seeds:'+id);syncSeedPacks(s);return {changed:true,message:'Pacote de '+c.name+' colocado na mochila.'}}
export function validSave(s){return s?.version===2&&Array.isArray(s.plots)&&(s.plots.length===LEGACY_PLOT_COUNT||s.plots.length===MAIN_PLOT_COUNT)&&Number.isFinite(s.money)&&Number.isFinite(s.player?.x)&&Number.isFinite(s.player?.z)&&Number.isInteger(s.season)&&s.season>=0&&s.season<SEASONS.length&&s.plots.every(p=>p&&(!p.crop||isCrop(p.crop)))&&(!s.seed||isCrop(s.seed))&&(!s.held||isItem(s.held))&&(s.inventory===undefined||(Array.isArray(s.inventory)&&s.inventory.length<=24&&s.inventory.every(isItem)))}

export const BAG_CAPACITY=24;
export function stash(s){if(!s.held)return {message:'Você não está carregando nada.'};s.inventory??=[];if(s.inventory.length>=BAG_CAPACITY)return {message:'Mochila cheia. Retire um item para abrir espaço.'};s.inventory.push(s.held);s.held=null;return {changed:true,message:'Colheita guardada na mochila. Mãos livres!'};}
export function retrieve(s,index){const packet=s.inventory?.[index];if(ITEMS[packet]?.kind==='seed'){s.seed=ITEMS[packet].cropId;s.tool='seed';syncSeedPacks(s);return {changed:true,message:ITEMS[packet].name+' selecionadas para plantar.'}};if(s.held)return {message:'Guarde ou entregue primeiro o item nas mãos.'};if(!Number.isInteger(index)||index<0||index>=(s.inventory?.length||0))return {message:'Item indisponível.'};s.held=s.inventory.splice(index,1)[0];return {changed:true,message:'Item nas mãos. Leve até a caixa de vendas.'};}

const seedCount=value=>Number.isFinite(value)&&value>0?Math.min(99999,Math.floor(value)):0;
const seedCounts=value=>{const result={};for(const id of Object.keys(CROPS)){const count=seedCount(value?.[id]);if(count)result[id]=count}return result};
/** Legacy seed bags move to the household chest once; later calls retain the equipped pack. */
export function syncSeedPacks(s){s.bags={};for(const id of s.inventory||[]){const c=ITEMS[id]?.cropId;if(c)s.bags[c]=(s.bags[c]||0)+1}return s.bags}
export function migrateSeedStorage(s){const chest=seedCounts(s.seedChest);s.inventory??=[];if(s.seedItemsVersion!==1){for(const[id,n]of Object.entries(seedCounts(s.bags))){const carried=Math.min(n,Math.max(0,BAG_CAPACITY-s.inventory.length));s.inventory.push(...Array(carried).fill('seeds:'+id));chest[id]=(chest[id]||0)+n-carried}s.seedItemsVersion=1}s.seedStorageVersion=1;s.seedChest=chest;syncSeedPacks(s);return chest}
export function returnSeeds(s){migrateSeedStorage(s);let n=0;s.inventory=s.inventory.filter(id=>{const c=ITEMS[id]?.cropId;if(!c)return true;s.seedChest[c]=(s.seedChest[c]||0)+1;n++;return false});syncSeedPacks(s);if(s.tool==='seed')s.tool='hand';return {changed:n>0,message:n+' pacotes devolvidos ao baú.'}}
export function takeSeed(s,id){migrateSeedStorage(s);if(!isCrop(id)||!(s.seedChest[id]>0))return {changed:false,message:'Não há sacos desta semente no baú.'};if(s.inventory.length>=BAG_CAPACITY)return {changed:false,message:'A mochila está cheia.'};s.seedChest[id]--;s.inventory.push('seeds:'+id);s.seed=id;syncSeedPacks(s);return {changed:true,message:'Um pacote de '+CROPS[id].name+' na mochila. Você pode levar mais.'}}
export function availableEggs(s,place){
 const day=s.year+'-'+s.season+'-'+s.day,collections=s.eggCollections||{};
 const inside=place==='farm'?'barn':place.startsWith('homestead:')?'homesteadBarn:'+place.split(':')[1]:place;
 const hens=ANIMALS.filter(a=>{
  if(a.species!=='chicken'||(s.animalLocations?.[a.id]||'barn')!==inside)return false;
  const status=animalStatus(s,a.id);
  return status.alive&&!status.sick;
 });
 return hens.filter((hen,i)=>!(i===0&&collections[place]===day)&&
  !Object.entries(collections).some(([key,value])=>value===day&&key.endsWith(':'+hen.id)));
}
export function collectEgg(s,key='barn',henId=null){
 if(s.held||s.carryingHay)return {changed:false,message:'Deixe as mãos livres para pegar o ovo.'};
 const place=typeof key==='string'?key.slice(0,80):'barn',hen=availableEggs(s,place).find(a=>!henId||a.id===henId);
 if(!hen)return {changed:false,message:'Não há ovos no ninho. Cada galinha saudável põe um por manhã.'};
 s.eggCollections??={};s.eggCollections[place+':'+hen.id]=s.year+'-'+s.season+'-'+s.day;
 s.held='egg';return {changed:true,rebuildArea:true,xpAction:'product',message:'Ovo de '+hen.name+' nas mãos. X guarda na mochila.'};
}
/** A charged pour waters a row of three in front of the avatar, using only the water available. */
export function hoeThree(s){
 if(toolBlocked(s,'hoe'))return {changed:false,message:'Leve a enxada à ferraria do Miguel.'};
 if(!hoeChargeReady(s))return {changed:false,message:'Prepare 12 quadrados com a enxada para liberar a carga.'};
 if(s.tool!=='hoe'||s.held||s.carryingHay||s.fatigue>=80)return {changed:false,message:'Equipe a enxada e descanse se estiver exausto.'};
 const center=frontTile(s);
 if(!center)return {changed:false,message:'Vire-se para a área de cultivo.'};
 const acrossZ=Math.abs(Math.sin(s.player.angle))>Math.abs(Math.cos(s.player.angle));
 const tiles=[];
 for(const offset of [0,-1,1]){
  const x=center.x+(acrossZ?0:offset),z=center.z+(acrossZ?offset:0),p=s.plots.find(q=>q.x===x&&q.z===z);
  if(!p||p.tilled||p.crop||p.obstacle||!canCultivate(s,p)||snowCovered(s,p))continue;
  p.tilled=true;tiles.push({x,z});
 }
 if(!tiles.length)return {changed:false,message:'Limpe a terra à sua frente antes de cavar.'};
 spend(s,tiles.length+1);return {changed:true,effect:'dust',tiles,xpAction:'till',xpCount:tiles.length,message:tiles.length+' quadrado(s) de terra preparados.'};
}
export function waterThree(s){
 if(toolBlocked(s,'water'))return {changed:false,message:'Leve o regador à ferraria do Miguel.'};
 if(s.held||s.carryingHay)return {changed:false,message:'Deixe as mãos livres para usar o regador.'};
 if(s.tool!=='water')return {changed:false,message:'Equipe o regador.'};
 if(s.fatigue>=80)return {changed:false,message:'Você está exausto. Volte para casa e durma.'};
 if(!(s.water>0))return {changed:false,message:'Regador vazio. Reabasteça no poço.'};
 const center=frontTile(s);if(!center)return {changed:false,message:'Vire-se para a área de cultivo.'};
 const acrossZ=Math.abs(Math.sin(s.player.angle))>Math.abs(Math.cos(s.player.angle)),tiles=[];
 const offsets=[0];for(let i=1;i<=(canStats(s).width-1)/2;i++)offsets.push(-i,i);
 for(const offset of offsets){const x=center.x+(acrossZ?0:offset),z=center.z+(acrossZ?offset:0),p=s.plots.find(q=>q.x===x&&q.z===z);if(p&&(p.tilled||snowCovered(s,p))&&!p.wet&&!p.obstacle&&canCultivate(s,p)&&s.water>0){p.wet=true;s.water--;tiles.push({x,z})}}
 if(!tiles.length)return {changed:false,message:'Prepare terra seca à sua frente para regar.'};spend(s,waterEffort(s,tiles.length));return {changed:true,effect:'water',tiles,xpAction:'water',xpCount:tiles.length,message:tiles.length+' '+(tiles.length===1?'quadrado regado.':'quadrados regados de uma vez.')};
}

// Stashing appends to the queue; withdrawing consumes its oldest available product.
export function retrieveNext(s){
 if(s.held)return {message:'Guarde ou entregue primeiro o item nas mãos.'};
 const queue=s.inventory||[];if(!queue.length)return {message:'A mochila está vazia.'};
 const id=queue[0],r=retrieve(s,0);
 if(r.changed&&ITEMS[id]?.kind==='seed')queue.push(queue.shift());
 return r;
}
