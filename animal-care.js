// Animal care is kept in the version-2 save without changing crop progress.
export const ANIMALS=Object.freeze([
 {id:'mimosa',name:'Mimosa',species:'cow',feedLabel:'Cocho de Mimosa'},
 {id:'estrela',name:'Estrela',species:'cow',feedLabel:'Cocho de Estrela'},
 {id:'amora',name:'Boi',species:'cow',kind:'bull',feedLabel:'Cocho do boi'},
 {id:'nuvem',name:'Nuvem',species:'sheep',feedLabel:'Cocho de Nuvem'},
 {id:'algodao',name:'Algodão',species:'sheep',feedLabel:'Cocho de Algodão'},
 {id:'pipoca',name:'Pipoca',species:'chicken',feedLabel:'Comedouro de Pipoca'},
 {id:'pacoca',name:'Paçoca',species:'chicken',feedLabel:'Comedouro de Paçoca'},
 {id:'canela',name:'Canela',species:'chicken',feedLabel:'Comedouro de Canela'}
].map(a=>Object.freeze(a)));
export const LIVESTOCK=Object.freeze([...ANIMALS,
 {id:'pitanga',name:'Pitanga',species:'chicken',feedLabel:'Comedouro de Pitanga',forSale:true},
 {id:'aurora',name:'Aurora',species:'cow',feedLabel:'Cocho de Aurora',forSale:true},
 {id:'floquinho',name:'Floquinho',species:'sheep',feedLabel:'Cocho de Floquinho',forSale:true}
]);
const byId=new Map(LIVESTOCK.map(a=>[a.id,a]));
const dayKey=s=>`${s.year}-${s.season}-${s.day}`;
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const validDay=x=>typeof x==='string'&&/^\d+-[0-3]-\d{1,2}$/.test(x)?x:null;
const clamp=x=>Math.max(0,Math.min(100,Math.round(x)));
export function migrateAnimalCare(s){
 const old=record(s.animalCare)?s.animalCare:{},prior=record(old.animals)?old.animals:{},animals={};
 for(const a of LIVESTOCK){const p=record(prior[a.id])?prior[a.id]:{};animals[a.id]={happiness:Number.isFinite(p.happiness)?clamp(p.happiness):50,fedDay:validDay(p.fedDay)||validDay(old.feedDay),petDay:validDay(p.petDay),unfedDays:Math.max(0,Math.min(100,Number(p.unfedDays)||0)),sickDays:Math.max(0,Math.min(6,Number(p.sickDays)||0)),sick:p.sick===true,alive:a.forSale?p.alive===true:p.alive!==false,productDay:validDay(p.productDay),shearedAt:Number.isFinite(p.shearedAt)?p.shearedAt:-100}} 
 s.animalCare={schema:1,animals,settledDay:validDay(old.settledDay)};
 // A harvest and a hay portion cannot occupy the same hands in an imported save.
 s.carryingHay=s.carryingHay===true&&!s.held;
 return s.animalCare;
}
function care(s){return s.animalCare?.schema===1&&s.animalCare.animals?.floquinho?s.animalCare:migrateAnimalCare(s)}
export function animalStatus(s,id){
 const a=byId.get(id);if(!a)return null;const p=care(s).animals[id],fed=p.fedDay===dayKey(s);
 return {...a,alive:p.alive!==false,sick:p.sick===true,sickDays:p.sickDays||0,unfedDays:p.unfedDays||0,productDay:p.productDay,shearedAt:p.shearedAt,hungry:!fed,fed,happiness:p.happiness,hearts:Math.round(p.happiness/20),petted:p.petDay===dayKey(s),fedDay:p.fedDay,petDay:p.petDay};
}
export const animalDay=s=>(s.year-1)*120+s.season*30+s.day;
export function woolDaysRemaining(s,id){
 const p=animalStatus(s,id);return p?.species==='sheep'?Math.max(0,7-animalDay(s)+p.shearedAt):0;
}
export function pickHay(s){
 care(s);if(s.held)return {changed:false,message:'Guarde a colheita na mochila para pegar o feno.'};
 if(s.carryingHay)return {changed:false,message:'Você já carrega uma porção. Leve ao cocho ou devolva ao feno.'};
 s.carryingHay=true;return {changed:true,message:'Uma porção de feno nas mãos. Leve ao cocho de um animal com fome.'};
}
export function returnHay(s){
 care(s);if(!s.carryingHay)return {changed:false,message:'Você não está carregando feno.'};
 s.carryingHay=false;return {changed:true,message:'Feno devolvido ao depósito. Suas mãos estão livres.'};
}
export function useChickenSilo(s){
 if(s.held==='chickenFeed'){
  s.held=null;
  return {changed:true,message:'Ração devolvida ao silo.'};
 }
 if(s.held||s.carryingHay)return {changed:false,message:'Deixe as mãos livres para pegar ração.'};
 s.held='chickenFeed';
 return {changed:true,message:'Ração nas mãos. Encha um comedouro ou devolva a porção ao silo.'};
}
export function feedAnimal(s,id){
 const a=byId.get(id);if(!a)return {changed:false,message:'Este cocho não pertence a um animal.'};
 const p=care(s).animals[id];if(!p.alive)return {changed:false,message:a.name+' não está mais no rebanho.'};if(p.fedDay===dayKey(s))return {changed:false,message:`${a.name} já comeu hoje. Guarde esta porção para outro animal.`};
 if(a.species==='chicken'){if(s.held!=='chickenFeed'&&s.held!=='corn')return {changed:false,message:'Pegue ração no silo ou leve milho ao comedouro.'};s.held=null}else{if(!s.carryingHay)return {changed:false,message:'Pegue uma porção de feno no depósito antes de encher este cocho.'};s.carryingHay=false;}p.fedDay=dayKey(s);p.happiness=clamp(p.happiness+8);
 return {changed:true,xpAction:'care',message:`Você encheu o cocho de ${a.name}. Bem alimentado por hoje! ♥`};
}
export function petAnimal(s,id){
 const a=byId.get(id);if(!a)return {changed:false,message:'Este animal não está por perto.'};
 const p=care(s).animals[id];if(!p.alive)return {changed:false,message:a.name+' não está mais no rebanho.'};if(s.carryingHay)return {changed:false,message:'Coloque primeiro o feno em um cocho para fazer carinho.'};
 if(s.held)return {changed:false,message:'Guarde a colheita para fazer carinho com as mãos livres.'};
 if(p.petDay===dayKey(s))return {changed:false,message:`${a.name} já recebeu seu carinho hoje. ♥`};
 p.petDay=dayKey(s);p.happiness=clamp(p.happiness+3);return {changed:true,message:`${a.name} gostou do seu carinho! ♥`};
}
// Call once BEFORE simulation.sleep changes the calendar. Repeated calls are safe.
export function advanceAnimalDay(s){
 const c=care(s),day=dayKey(s);if(c.settledDay===day)return {changed:false,message:''};
 let hungry=0;const notices=[];for(const a of LIVESTOCK){const p=c.animals[a.id];if(!p.alive)continue;if(p.fedDay!==day){p.happiness=clamp(p.happiness-10);p.unfedDays=(p.unfedDays||0)+1;hungry++}else p.unfedDays=0;if(p.sick){p.sickDays=(p.sickDays||0)+1}else if(p.unfedDays>=2){p.sick=true;p.sickDays=0;notices.push(a.name+' adoeceu. Procure a veterinária.')}if(p.sick&&p.sickDays>=6){p.alive=false;notices.push(a.name+' morreu após seis dias sem tratar a doença.');delete s.herdRoutes?.[a.id];delete s.animalWander?.[a.id];if(s.tractor?.cargo===a.id)s.tractor.cargo=null;if(s.pickup?.animal===a.id)delete s.pickup.animal;if(s.animalLocations)s.animalLocations[a.id]='barn'}else if(p.sick)notices.push(a.name+': doente, '+(6-p.sickDays)+' dias para tratar.')}s.gathered??={};s.gathered['animal-health-notice']=notices.join(' ');
 c.settledDay=day;s.carryingHay=false;
 return {changed:true,message:hungry?`${hungry} ${hungry===1?'animal ficou':'animais ficaram'} sem comida e ${hungry===1?'perdeu':'perderam'} felicidade.`:'Todos os animais passaram o dia bem alimentados.'};
}

export function treatAnimal(s,id){const a=byId.get(id),p=care(s).animals[id];if(!a||!p?.alive||!p.sick)return {changed:false,message:'Escolha um animal vivo e doente.'};p.sick=false;p.sickDays=0;return {changed:true,message:a.name+' foi tratado. Continue alimentando todos os dias.'}}
export function animalAlive(s,id){return care(s).animals[id]?.alive!==false}

export const LIVESTOCK_PRICES=Object.freeze({chicken:350,cow:1500,sheep:1000});
export function vacantAnimal(s,species){
 return LIVESTOCK.find(a=>a.species===species&&a.forSale&&!animalAlive(s,a.id))||
  LIVESTOCK.find(a=>a.species===species&&a.kind!=='bull'&&!animalAlive(s,a.id));
}
export function purchaseAnimal(s,species){
 const price=LIVESTOCK_PRICES[species],a=vacantAnimal(s,species);
 if(!price||!a)return {changed:false,message:'Todas as vagas desta espécie já estão ocupadas.'};
 if(!Number.isFinite(s.money)||s.money<price)return {changed:false,message:'Dinheiro insuficiente.'};
 s.animalCare.animals[a.id]={alive:true,happiness:50,sick:false,sickDays:0,unfedDays:0,
  fedDay:dayKey(s),petDay:null,productDay:null,shearedAt:-100};
 s.animalLocations??={};s.animalLocations[a.id]='barn';delete s.herdRoutes?.[a.id];delete s.animalWander?.[a.id];
 s.money-=price;return {changed:true,message:a.name+' chegou '+(species==='chicken'?'ao galinheiro.':'ao celeiro.')};
}
