import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,validSave,ITEMS,ship,waterThree,sleep} from './simulation.js';
import {processProduct,economyState} from './rural-economy.js';
import {award,playerLevel,xpForLevel,maxEnergy,skillState,forgeCan,canStats,hoeChargeReady,hammerLargeReady,lumberHits,strikeResource,resourceCleared,cookRecipe,discardKitchenItem,friedEggTiming,RECIPES,cookingContestScore,toolCondition,wearTool,restoreTool,moveVehicleWear,tractorCondition,cartCondition,serviceCart,serviceTractor} from './player-skills.js';
import {fieldForState,TILE,canCultivate} from './cultivation-layout.js';
test('old save survives and only player level rises, capped at 99',()=>{
 const s=freshState();s.money=5210;const old=structuredClone(s);
 assert.equal(playerLevel(s),1);assert.equal(maxEnergy(s),100);
 skillState(s);assert.equal(s.money,old.money);assert.deepEqual(s.plots,old.plots);assert.ok(validSave(s));
 for(let i=0;i<6;i++)award(s,'cook');
 assert.equal(playerLevel(s),2);assert.equal(maxEnergy(s),101);
 s.progression.xp=xpForLevel(99)-1;award(s,'harvest',100);
 assert.equal(playerLevel(s),99);assert.equal(s.progression.xp,xpForLevel(99));
 sleep(s);assert.equal(s.stamina,247);
});
test('hoe practice unlocks charge and rock practice gates large rocks',()=>{
 const s=freshState();assert.ok(!hoeChargeReady(s));assert.ok(!hammerLargeReady(s));
 s.tool='hammer';const r={id:'fox-stone-3',kind:'rock'};assert.ok(!strikeResource(s,r).changed);
 award(s,'till',12);award(s,'hammer',12);assert.ok(hoeChargeReady(s));assert.ok(hammerLargeReady(s));
 assert.ok(!strikeResource(s,r).resourceCleared);assert.ok(strikeResource(s,r).resourceCleared);
 assert.equal(s.finds['Pedra de forja'],3);assert.ok(!strikeResource(s,r).changed);s.season++;assert.ok(!resourceCleared(s,r.id));
});
test('axe progresses from five strikes to one, no double reward',()=>{
 const s=freshState();s.tool='axe';const tree={id:'fox-wood-0',kind:'tree'};
 assert.equal(lumberHits(s),5);
 for(let i=0;i<4;i++){assert.ok(!strikeResource(s,tree).resourceCleared);award(s,'axe')}
 assert.ok(strikeResource(s,tree).resourceCleared);assert.equal(s.lumber,5);
 s.season++;award(s,'axe',100);assert.equal(lumberHits(s),1);
 assert.ok(strikeResource(s,tree).resourceCleared);assert.equal(s.lumber,10);
});
test('watering conversion requires use and stone; charge affects dry squares only',()=>{
 const s=freshState();s.tool='water';s.finds={'Pedra de forja':1};
 assert.ok(!forgeCan(s).changed);award(s,'water',36);assert.ok(forgeCan(s).changed);assert.equal(canStats(s).width,5);
 const f=fieldForState(s),center=s.plots.find(p=>p.z>0&&p.x>=2&&p.x<f.cols-2&&[-2,-1,0,1,2].every(i=>canCultivate(s,s.plots[p.z*f.cols+p.x+i]))),{x,z}=center;s.player={x:f.x+x*TILE,z:f.z+(z-1)*TILE,angle:0};for(const p of s.plots)if(p.z===z&&Math.abs(p.x-x)<=2){p.tilled=true;p.wet=false;p.obstacle=null;p.crop=null}
 const charge=waterThree(s);assert.equal(charge.tiles?.length,5);assert.ok(!waterThree(s).changed);
 assert.equal(s.finds['Pedra de forja'],0);
});
test('first dish burns, practice improves the same recipe to perfect, and dishes sell',()=>{
 const s=freshState();const ranks=[];
 for(let attempt=0;attempt<7;attempt++){s.inventory=[...RECIPES.boiledEgg.ingredients];s.held=null;const r=cookRecipe(s,'boiledEgg');ranks.push(r.rank);assert.ok(r.changed);award(s,r.xpAction);if(s.held)assert.ok(ITEMS[s.held]);}
 assert.deepEqual(ranks.slice(0,2),[0,1]);assert.equal(ranks.at(-1),4);assert.ok(cookingContestScore(s,'boiledEgg').eligible);
 s.inventory=['milk','potato'];s.held=null;assert.equal(cookRecipe(s,'potatoSoup').rank,0);
 s.inventory=['egg'];s.held=null;const r=cookRecipe(s,'boiledEgg');assert.equal(s.inventory[0],r.item);s.held=s.inventory.pop();assert.ok(ship(s).changed);
});
test('practiced cheese is priced higher; original product remains valid',()=>{
 const s=freshState();economyState(s).machines.cheese=true;s.held='milk';assert.equal(processProduct(s,'cheese').xpAction,'cheese');assert.equal(s.held,'cheese');
 award(s,'cheese',25);s.held='milk';processProduct(s,'cheese');assert.equal(s.held,'cheese:quality:2');assert.ok(ITEMS[s.held].price>ITEMS.cheese.price);assert.ok(validSave(s));
});
test('tool never breaks while healthy; overhaul preserves upgrade and break preserves practice',()=>{
 const s=freshState();s.money=1000;const p=skillState(s);p.can=2;award(s,'water',100);
 for(let i=0;i<420;i++)assert.ok(!wearTool(s,'water',()=>0).includes('quebrou'));
 assert.equal(toolCondition(s,'water'),160);assert.ok(restoreTool(s,'water').changed);assert.equal(p.can,2);
 p.wear.water=30;assert.ok(wearTool(s,'water',()=>0).includes('quebrou'));assert.equal(p.can,0);
 assert.equal(p.watering,100);assert.ok(restoreTool(s,'water').changed);assert.equal(toolCondition(s,'water'),1000);
});
test('vehicle wear accumulates slowly only on use, workshop restores each one',()=>{
 const s=freshState();s.money=300;moveVehicleWear(s,'tractor',100);moveVehicleWear(s,'cart',100);
 assert.equal(tractorCondition(s),99.3);assert.equal(cartCondition(s),99.4);assert.ok(serviceTractor(s).changed);assert.equal(cartCondition(s),99.4);assert.ok(serviceCart(s).changed);assert.equal(cartCondition(s),100);
});
test('breakdown triggers once and calls Caio without changing condition or the save',async()=>{
 const {vehicleBreakdownNotice,requestVehicleTow}=await import('./player-skills.js');
 const s=freshState();s.money=450;s.tractor={condition:0};
 assert.ok(vehicleBreakdownNotice(s,'tractor'));assert.ok(!vehicleBreakdownNotice(s,'tractor'));
 assert.ok(requestVehicleTow(s,'tractor'));assert.equal(s.tractor.condition,0);
 assert.equal(s.progression.breakdowns.tractor,'requested');assert.ok(serviceTractor(s).changed);
 assert.equal(s.tractor.condition,100);assert.equal(s.progression.breakdowns.tractor,undefined);
});

test('first egg uses one bag slot and reload keeps the charred result',()=>{
 const s=freshState();s.inventory=['egg','egg'];
 const first=cookRecipe(s,'boiledEgg');assert.equal(first.rank,0);assert.deepEqual(s.inventory,['egg','burntEgg']);assert.equal(ITEMS.burntEgg.name,'Ovo queimado');assert.ok(!s.held);
 const reloaded=JSON.parse(JSON.stringify(s));assert.ok(validSave(reloaded));
 const second=cookRecipe(reloaded,'boiledEgg');assert.equal(second.rank,1);assert.deepEqual(reloaded.inventory,['burntEgg','dish:boiledEgg:1']);
 assert.equal(cookRecipe(reloaded,'boiledEgg').changed,false);
});

test('kitchen bin discards only the held item, never a backpack item',()=>{
 const s=freshState();s.inventory=['burntEgg','egg'];
 assert.equal(discardKitchenItem(s).changed,false);
 s.held='burntEgg';assert.equal(ship(s).changed,false);assert.equal(s.held,'burntEgg');
 assert.ok(discardKitchenItem(s,'Ovo queimado').changed);assert.equal(s.held,null);
 assert.deepEqual(s.inventory,['burntEgg','egg']);
 s.held='potato';assert.ok(discardKitchenItem(s,'Batata').changed);
});
test('first fried egg can succeed in the hidden timing window, attempts stay saved',()=>{
 const s=freshState();s.inventory=['egg','egg','egg'];
 const timing=[4999,5000,6500,6510].map(friedEggTiming);assert.deepEqual(timing,['burnt','ready','ready','burnt']);
 assert.equal(cookRecipe(s,'boiledEgg',timing[1]).rank,1);
 assert.equal(cookRecipe(s,'boiledEgg',timing[0]).rank,0);
 assert.equal(s.progression.recipes.boiledEgg.attempts,2);
 assert.ok(validSave(JSON.parse(JSON.stringify(s))));
});
