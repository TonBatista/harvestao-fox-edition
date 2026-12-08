export const MAX_LEVEL=99;
export const xpForLevel=level=>{const n=Math.min(MAX_LEVEL,Math.max(1,Math.floor(Number(level)||1)))-1;return 12*n*n+36*n};
const integer=(n,max=1e6)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const groups={water:1,till:1,sow:2,harvest:4,forage:2,clear:2,care:3,product:4,ship:2,cook:8,photo:4,craft:5,axe:3,hammer:3,ride:3,workshop:6,cheese:5,mayo:5,sickle:2,snow:1};
export const RECIPES={
  boiledEgg:{name:'Ovo frito',ingredients:['egg'],difficulty:0},
  potatoSoup:{name:'Sopa de batata',ingredients:['potato','milk'],difficulty:8},
  cornCream:{name:'Creme de milho',ingredients:['corn','milk'],difficulty:12},
};
export const DISH_LABELS=['Queimado','Simples','Bom','Ótimo','Perfeito'];
export const CANS=[
 {name:'Regador comum',width:3,capacity:100,practice:0,stone:0},
 {name:'Regador de cobre',width:5,capacity:130,practice:36,stone:1},
 {name:'Regador reforçado',width:7,capacity:160,practice:120,stone:3},
];
export function skillState(s){
 let p=s.progression;if(!object(p))p=s.progression={};
 p.xp=integer(p.xp,xpForLevel(MAX_LEVEL));p.watering=integer(p.watering);p.cooking=integer(p.cooking);
 p.can=integer(p.can,CANS.length-1);if(!object(p.practice))p.practice={};if(!object(p.resources))p.resources={};if(!object(p.wear))p.wear={};if(!object(p.broken))p.broken={};if(!object(p.recipes))p.recipes={};
 for(const k of Object.keys(p.recipes)){const r=p.recipes[k];if(!Object.hasOwn(RECIPES,k)||!object(r)){delete p.recipes[k];continue}r.attempts=integer(r.attempts);r.best=integer(r.best,100)}
 if(!object(p.daily))p.daily={};return p;
}
export function playerLevel(s){const raw=integer(s.progression?.xp,xpForLevel(MAX_LEVEL));let lo=1,hi=MAX_LEVEL;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(xpForLevel(mid)<=raw)lo=mid;else hi=mid-1}return lo}
export function award(s,kind,count=1){
 if(!Object.hasOwn(groups,kind))return {gained:0};
 const p=skillState(s),units=integer(count,100);if(!units)return {gained:0};
 const level=playerLevel(s),oldEnergy=maxEnergy(s),date=[s.year,s.season,s.day].join(':');
 if(p.daily.day!==date)p.daily={day:date,by:{}};
 if(!object(p.daily.by))p.daily.by={};
 // Regular work keeps paying. Heavy repetition of one activity earns less after the first ten.
 const before=integer(p.daily.by[kind]),normal=Math.max(0,Math.min(units,10-before));
 p.daily.by[kind]=before+units;
 const raw=normal*groups[kind]+(units-normal)*Math.max(1,Math.floor(groups[kind]/3));
 const gained=Math.min(raw,xpForLevel(MAX_LEVEL)-p.xp);p.xp+=gained;if(Number.isFinite(s.stamina))s.stamina=Math.min(maxEnergy(s),s.stamina+maxEnergy(s)-oldEnergy);p.practice[kind]=integer(integer(p.practice[kind])+units);
 if(kind==='water')p.watering=integer(p.watering+units);
 if(kind==='cook')p.cooking=integer(p.cooking+units);
 return {gained,level,after:playerLevel(s)};
}
export const canStats=s=>CANS[integer(s.progression?.can,CANS.length-1)];
export const waterEffort=(s,n)=>Math.max(1,Math.min(4,n+1)-(integer(s.progression?.watering)>=60?1:0));
export const stoneCount=s=>integer(s.finds?.['Pedra de forja']);
export function addForgeStone(s){if(!object(s.finds))s.finds={};s.finds['Pedra de forja']=stoneCount(s)+1;}
export function forgeCan(s){
 const p=skillState(s),next=CANS[p.can+1];
 if(toolBlocked(s,'water'))return {changed:false,message:'Reforme ou reponha o regador antes de melhorar.'};
 if(!next)return {changed:false,message:'Seu regador já recebeu a última melhoria.'};
 if(p.watering<next.practice)return {changed:false,message:'Pratique regar '+(next.practice-p.watering)+' quadrado(s) a mais.'};
 if(stoneCount(s)<next.stone)return {changed:false,message:'Leve '+next.stone+' pedra(s) de forja ao Miguel.'};
 s.finds['Pedra de forja']-=next.stone;p.can++;s.water=Math.min(next.capacity,Math.max(0,s.water||0));return {changed:true,message:next.name+' ficou pronto!',xpAction:'craft'};
}
export const AXES=Object.freeze([
 Object.freeze({name:'Machado comum',practice:0,stone:0,cost:0}),
 Object.freeze({name:'Machado de cobre',practice:12,stone:1,cost:120}),
 Object.freeze({name:'Machado reforçado',practice:50,stone:3,cost:280}),
]);
export const LARGE_STUMP_PRACTICE=20;
export const axeGrade=s=>integer(s.progression?.axeGrade,AXES.length-1);
export function forgeAxe(s){
 const grade=axeGrade(s),next=AXES[grade+1];
 if(toolBlocked(s,'axe'))return {changed:false,message:'Reforme ou reponha o machado antes de melhorar.'};
 if(!next)return {changed:false,message:'Seu machado já recebeu a última melhoria.'};
 const practice=practiceCount(s,'axe');
 if(practice<next.practice)return {changed:false,message:'Faltam '+(next.practice-practice)+' usos do machado para forjar a melhoria.'};
 if(stoneCount(s)<next.stone)return {changed:false,message:'Leve '+next.stone+' pedra(s) de forja ao Miguel.'};
 if(integer(s.money)<next.cost)return {changed:false,message:'A melhoria custa '+next.cost+' G.'};
 s.finds['Pedra de forja']-=next.stone;s.money-=next.cost;skillState(s).axeGrade=grade+1;
 return {changed:true,message:next.name+' ficou pronto!',xpAction:'craft'};
}

export function recipeAttempts(s,id){return integer(s.progression?.recipes?.[id]?.attempts)}
const foodQuality=(a,practice,difficulty)=>a===0?0:Math.min(100,Math.max(24,42+(a-1)*15+Math.min(16,Math.floor(practice/2))-difficulty));
export const qualityRank=quality=>quality===0?0:quality<55?1:quality<74?2:quality<100?3:4;
export function canCook(s,id){const r=Object.hasOwn(RECIPES,id)?RECIPES[id]:null;return !!r&&!s.held&&!s.carryingHay&&r.ingredients.every(x=>s.inventory?.includes(x))}
export const FRIED_EGG_WINDOW=Object.freeze({readyAt:5000,expiresAt:6500});
export function friedEggTiming(elapsed){
 return !Number.isFinite(elapsed)||elapsed<FRIED_EGG_WINDOW.readyAt||elapsed>FRIED_EGG_WINDOW.expiresAt?'burnt':'ready';
}
export function cookRecipe(s,id,timing){
 const r=Object.hasOwn(RECIPES,id)?RECIPES[id]:null;
 if(!r||!canCook(s,id))return {changed:false,message:'Deixe as mãos livres e coloque os ingredientes na mochila.'};
 const p=skillState(s),attempts=recipeAttempts(s,id);
 const quality=id==='boiledEgg'&&timing==='burnt'?0:id==='boiledEgg'&&timing==='ready'?Math.max(42,foodQuality(attempts,p.cooking,r.difficulty)):foodQuality(attempts,p.cooking,r.difficulty);
 const rank=qualityRank(quality);
 for(const ingredient of r.ingredients)s.inventory.splice(s.inventory.indexOf(ingredient),1);
 p.recipes[id]={attempts:attempts+1,best:Math.max(quality,p.recipes[id]?.best||0)};
 const item=rank>0?'dish:'+id+':'+rank:id==='boiledEgg'?'burntEgg':null;
 if(id==='boiledEgg')s.inventory.push(item);
 else if(item)s.held=item;
 const message=id==='boiledEgg'?(rank===0?'Ovo queimado':'Ovo frito · '+DISH_LABELS[rank])+' guardado na mochila.':r.name+' · '+DISH_LABELS[rank]+(rank===0?'. Você ganhou prática.':'. O prato está nas suas mãos.');
 return {changed:true,quality,rank,item,xpAction:'cook',message};
}
export function discardKitchenItem(s,name){
 if(!s.held||!name)return {changed:false,message:'Tire um item da mochila e segure-o para descartar.'};
 s.held=null;
 return {changed:true,message:name+' no lixo.'};
}
// Scoring hook for a future contest, without introducing a calendar event.
export function cookingContestScore(s,id){
 const r=s.progression?.recipes?.[id],practice=integer(s.progression?.cooking),best=integer(r?.best,100);
 return {eligible:practice>=3&&best>0,score:Math.min(100,Math.round(best*.8+Math.min(20,practice*2)))};
}

export const maxEnergy=s=>100+Math.floor((playerLevel(s)-1)*1.5);
export const practiceCount=(s,k)=>integer(s.progression?.practice?.[k]);
export const hoeChargeReady=s=>practiceCount(s,'till')>=12;
export const hammerLargeReady=s=>practiceCount(s,'hammer')>=12;
export const lumberHits=s=>practiceCount(s,'axe')>=90?1:practiceCount(s,'axe')>=35?2:practiceCount(s,'axe')>=12?3:5;
export const rideBonus=s=>1+Math.min(.18,practiceCount(s,'ride')*.003);
export function productGrade(s,k){const n=practiceCount(s,k);return n>=20?2:n>=7?1:0}
export const PRODUCT_GRADES=['','Artesanal','Seleção'];
export const gradedProduct=(s,k)=>{const n=productGrade(s,k);return n?k+':quality:'+n:k};
const resourceSeason=s=>[s.year,s.season].join(':');
const largeStumpId=id=>typeof id==='string'&&/^fox-stump-[0-9]+$/.test(id);
export function resourceCleared(s,id){const x=s.progression?.resources?.[id];return x?.cleared===true&&(largeStumpId(id)||x.season===resourceSeason(s))}
export function strikeResource(s,{id,kind}={}){
 const stump=kind==='largeStump',wood=kind==='tree'||stump,pattern=kind==='tree'?/^fox-wood-[0-9]+$/:kind==='rock'?/^fox-stone-[0-9]+$/:null;
 if(typeof id!=='string'||!(stump?largeStumpId(id):pattern?.test(id)))return {changed:false,message:'Recurso indisponível.'};
 if(s.held||s.carryingHay||s.fatigue>=80)return {changed:false,message:'Descanse e deixe as mãos livres.'};
 const tool=wood?'axe':'hammer';
 if(toolBlocked(s,tool))return {changed:false,message:'Leve esta ferramenta à ferraria do Miguel.'};
 if(s.tool!==tool)return {changed:false,message:wood?'Equipe o machado.':'Equipe o martelo.'};
 if(stump&&axeGrade(s)<1)return {changed:false,message:'Leve o machado à ferraria do Miguel. O tronco grande exige Machado de cobre ou melhor.'};
 if(stump&&practiceCount(s,'axe')<LARGE_STUMP_PRACTICE)return {changed:false,message:'Pratique mais em árvores: o tronco grande exige '+LARGE_STUMP_PRACTICE+' usos de machado.'};
 if(kind==='rock'&&!hammerLargeReady(s))return {changed:false,message:'Pratique com pedras pequenas antes de quebrar a rocha grande.'};
 if(resourceCleared(s,id))return {changed:false,message:stump?'Você já retirou este tronco.':'Você já recolheu este recurso nesta estação.'};
 const p=skillState(s),season=resourceSeason(s),previous=p.resources[id],max=stump?Math.max(2,lumberHits(s)+3-axeGrade(s)):wood?lumberHits(s):2;
 const hits=(stump||previous?.season===season?integer(previous?.hits,12):0)+1,cleared=hits>=max;
 p.resources[id]={season,hits,cleared};
 const cost=stump?5:wood?3:4;s.stamina=Math.max(0,(s.stamina||0)-cost);if(s.stamina===0)s.fatigue=Math.min(100,(s.fatigue||0)+cost*2);
 if(cleared){
  if(wood)s.lumber=integer(s.lumber)+(stump?12:5);
  else for(let i=0;i<3;i++)addForgeStone(s);
 }
 return {changed:true,resourceCleared:cleared,xpAction:tool,effect:'dust',message:cleared?(stump?'Tronco grande retirado · +12 madeiras.':wood?'Árvore cortada · +5 madeiras.':'Rocha quebrada · +3 pedras de forja.'):((max-hits)+' golpe(s) restantes.')};
}
export function tractorCondition(s){const n=s.tractor?.condition;return Number.isFinite(n)?Math.max(0,Math.min(100,n)):100}
export function markTractorWork(s,count=1){if(s.tractor)s.tractor.condition=Math.max(0,tractorCondition(s)-count*.4)}
export function serviceTractor(s){
 if(tractorCondition(s)>=100)return {changed:false,message:'O trator está em boas condições.'};
 const cost=Math.max(10,Math.ceil((100-tractorCondition(s))*(practiceCount(s,'workshop')>=8?1:2)));
 if(s.money<cost)return {changed:false,message:'A revisão custa '+cost+' G.'};
 s.money-=cost;s.tractor??={};s.tractor.condition=100;if(s.progression?.breakdowns)delete s.progression.breakdowns.tractor;return {changed:true,xpAction:'workshop',message:'Trator revisado por '+cost+' G.'};
}

export const WEAR_TOOLS={water:'Regador',hoe:'Enxada',hammer:'Martelo',axe:'Machado',sickle:'Foice'};
export const toolCondition=(s,id)=>s.progression?.broken?.[id]?0:Number.isFinite(s.progression?.wear?.[id])?Math.max(0,Math.min(1000,s.progression.wear[id])):1000;
export const toolBlocked=(s,id)=>Object.hasOwn(WEAR_TOOLS,id)&&toolCondition(s,id)<=0;
export const toolPrice=(s,id)=>s.progression?.broken?.[id]?120:Math.max(12,Math.ceil((1000-toolCondition(s,id))*.065));
export function wearTool(s,id,random=Math.random){
 if(!Object.hasOwn(WEAR_TOOLS,id)||toolBlocked(s,id))return '';
 const p=skillState(s);p.wear??={};p.broken??={};const before=toolCondition(s,id),after=Math.max(0,before-2);
 p.wear[id]=after;
 if(after<72&&random()<.012){p.broken[id]=true;if(id==='water')p.can=0;if(id==='axe')p.axeGrade=0;return WEAR_TOOLS[id]+' quebrou. O Miguel vende uma ferramenta básica.'}
 if(!after)return WEAR_TOOLS[id]+' está sem condições. Leve para reformar.';
 if(before>150&&after<=150)return WEAR_TOOLS[id]+' está gasto. O Miguel pode reformá-lo.';
 return '';
}
export function restoreTool(s,id){
 if(!Object.hasOwn(WEAR_TOOLS,id)||toolCondition(s,id)>=1000)return {changed:false,message:'A ferramenta não precisa de reforma.'};
 const p=skillState(s),broken=!!p.broken?.[id],price=toolPrice(s,id);
 if(s.money<price)return {changed:false,message:'Você precisa de '+price+' G.'};
 s.money-=price;p.wear??={};p.broken??={};p.wear[id]=1000;delete p.broken[id];if(broken&&id==='axe')p.axeGrade=0;
 return {changed:true,xpAction:'workshop',message:WEAR_TOOLS[id]+(broken?' básico comprado.':' reformado sem perder as melhorias.')};
}
export const cartCondition=s=>Number.isFinite(s.progression?.cartCondition)?Math.max(0,Math.min(100,s.progression.cartCondition)):100;
export const cartEfficiency=s=>.68+.32*cartCondition(s)/100;
export const tractorEfficiency=s=>.65+.35*tractorCondition(s)/100;
export function moveVehicleWear(s,kind,distance){
 if(!Number.isFinite(distance)||distance<=0)return '';
 const previous=kind==='tractor'?tractorCondition(s):cartCondition(s),remaining=Math.max(0,previous-distance*(kind==='tractor'?.007:.006));
 if(kind==='tractor'){s.tractor??={};s.tractor.condition=remaining}
 else {if(!object(s.progression))s.progression={};s.progression.cartCondition=remaining}
 return previous>15&&remaining<=15?(kind==='tractor'?'Trator':'Carroça')+' precisa de revisão na oficina.':'';
}
export function serviceCart(s){
 const wear=100-cartCondition(s);
 if(wear<=0)return {changed:false,message:'A carroça está em boas condições.'};
 const price=Math.max(10,Math.ceil(wear*(practiceCount(s,'workshop')>=8?1:2)));
 if(s.money<price)return {changed:false,message:'A revisão da carroça custa '+price+' G.'};
 s.money-=price;skillState(s).cartCondition=100;if(s.progression?.breakdowns)delete s.progression.breakdowns.cart;return {changed:true,xpAction:'workshop',message:'Carroça revisada por '+price+' G.'};
}

export function vehicleBreakdownNotice(s,kind){
 if(!['tractor','cart'].includes(kind)||(kind==='tractor'?tractorCondition(s):cartCondition(s))>0)return false;
 const p=skillState(s);if(!object(p.breakdowns))p.breakdowns={};
 if(p.breakdowns[kind])return false;p.breakdowns[kind]='noticed';return true;
}
export function requestVehicleTow(s,kind){
 if(!['tractor','cart'].includes(kind)||(kind==='tractor'?tractorCondition(s):cartCondition(s))>0)return false;
 const p=skillState(s);if(!object(p.breakdowns))p.breakdowns={};p.breakdowns[kind]='requested';return true;
}
