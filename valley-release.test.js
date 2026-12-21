import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,sleep,validSave} from './simulation.js';
import {lawnKey,mow} from './lawn.js';
import {migrateCultivation} from './cultivation-layout.js';
import {farmPoint,migrateFarmLayout,applyFarmLayout,validateFarmLayout} from './farm-customization.js';
import {claimMower,buySupply} from './rural-economy.js';
import {truck,cargoOptions,chassis,restorePickup} from './pickup.js';
import {backupBeforeValley,restoreBeforeValley,BEFORE_VALLEY,FOX_SAVE_KEY} from './fox-save-transfer.js';
import {migrateAnimalCare} from './animal-care.js';
import {migrateTransport} from './transport-rules.js';
import {recoverTractorOnce} from './tractor-recovery.js';
import {tractorFootprint} from './vehicle-collisions.js';
import {trailSupports,bridges,brookX} from './v5-layout.js';
import {crossings} from './canyon.js';
import {ownsTool,setToolPacked,usableTools} from './tool-loadout.js';
const reload=s=>JSON.parse(JSON.stringify(s));
test('grama por dia, chuva e estiagem, recarga e áreas excluídas',()=>{
 const s=freshState(),id=lawnKey(-3.25,-12.25),cells=new Set([id]);
 s.region='farm';
 const cut=()=>mow(s,cells,-3,-12,1,()=>{});
 assert.equal(mow(s,cells,8,8,1,()=>{}),false);
 assert.ok(cut());assert.ok(!cut());
 const copy=reload(s);
 for(let n=0;n<4;n++)sleep(copy);
 assert.deepEqual(copy.lawnCuts,{});
 s.weather='rain';sleep(s);assert.equal(s.lawnCuts[id],4);
 s.sunnyDays=4;s.weather='sun';sleep(s);assert.equal(s.lawnCuts[id],3);
 s.season=3;assert.ok(!cut());s.season=1;s.region='lake';assert.ok(!cut());
});
test('cortador gratuito ou comprado uma vez, equipado e guardado',()=>{
 for(const free of [true,false]){
  const s=freshState();s.region='toolroom';
  assert.ok(free?claimMower(s):buySupply(s,'mower').changed);
  assert.ok(!claimMower(s));assert.ok(!buySupply(s,'mower').changed);
  assert.equal(s.money,free?300:50);assert.ok(ownsTool(reload(s),'mower'));
  assert.ok(setToolPacked(s,'mower',true));assert.ok(usableTools(reload(s)).includes('mower'));
  assert.ok(setToolPacked(s,'mower',false));
 }
});
test('migração atual e 144 canteiros, cópia fiel e reversível',()=>{
 for(const legacy of [false,true]){
  const s=freshState();s.money=1973;s.inventory=['turnip'];s.region='farm';
  if(legacy){delete s.homePlots;s.plots=Array.from({length:144},(_,i)=>({x:i%12,z:Math.floor(i/12),tilled:true,crop:i===0?'turnip':null,age:1}))}
  s.farmLayout={house:{x:2,z:-20,angle:.3}};s.player={x:3,z:5,angle:1};
  s.tractor={area:'farm',x:19,z:4,angle:1,fuel:78};s.tractorRecoveryVersion=1;
  migrateAnimalCare(s);
  const raw=JSON.stringify(s),store=new Map([[FOX_SAVE_KEY,raw]]);
  const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  backupBeforeValley(storage);
  const run=a=>{migrateCultivation(a);migrateTransport(a);recoverTractorOnce(a);truck(a);return a};
  const a=run(reload(s)),b=run(reload(a));
  assert.deepEqual(reload(a),reload(b));assert.ok(validSave(b));
  assert.deepEqual(b.inventory,s.inventory);assert.equal(b.money,s.money);assert.deepEqual(b.player,s.player);
  assert.equal(b.tractor.fuel,78);assert.deepEqual(b.farmLayout.house,s.farmLayout.house);
  assert.equal(b.plots[16*36+11].crop,'turnip');
  storage.setItem(FOX_SAVE_KEY,JSON.stringify(b));backupBeforeValley(storage);
  assert.equal(store.get(BEFORE_VALLEY),raw);assert.ok(restoreBeforeValley(storage,validSave));assert.equal(store.get(FOX_SAVE_KEY),raw);
 }
});
test('garagem editável sem mover veículo ou carga',()=>{
 const s=freshState(),d=truck(s);assert.equal(d.area,'farm');d.bed.push('wood');
 const parked=reload(d),map=reload(s.farmLayout);
 map.garage={x:13,z:8,angle:0};assert.ok(applyFarmLayout(s,map).ok);
 const a=reload(s);migrateFarmLayout(a);assert.deepEqual(truck(a),parked);
 assert.deepEqual(farmPoint(a,'garage',0,4),{x:13,z:12});
 map.garage={...map.house};assert.ok(!validateFarmLayout(a,map).ok);
});
test('caçamba sem duplicação, carga e recarga',()=>{
 let s=freshState();s.region='farm';migrateAnimalCare(s);migrateTransport(s);s.carryingHay=true;s.lumber=1;s.inventory=['turnip'];
 function click(prefix){let buttons;cargoOptions(s,'farm',(_,__,b)=>buttons=b,()=>{});const btn=buttons.find(b=>b.name.startsWith(prefix));assert.ok(btn&&!btn.disabled,prefix);btn.run()}
 for(const item of ['feno','madeira',''])click('Guardar '+item);
 s=reload(s);assert.deepEqual(s.pickup.bed,['hay','wood','turnip']);assert.equal(s.lumber,0);
 for(let i=0;i<3;i++)click('Retirar ');
 assert.ok(s.carryingHay);assert.equal(s.lumber,1);assert.deepEqual(s.inventory,['turnip']);
 click('Embarcar ');const id=s.pickup.animal;s=reload(s);migrateTransport(s);
 assert.equal(s.animalLocations[id],'pickup');click('Desembarcar ');assert.ok(!s.pickup.animal);assert.equal(s.animalLocations[id],'barn');
});
test('pontes livres, bordas e resgate de trator com carretinha',()=>{
 const routes=[[70,-41,false],...crossings,...bridges.map(z=>[brookX(z),z,false])];
 assert.equal(routes.length,10);
 for(const [x,z,ns] of routes)for(const fn of [chassis,tractorFootprint])for(const q of [-1,1]){
  const pose={x,z,angle:Math.atan2(ns?0:q,ns?q:0)};
  assert.ok(trailSupports('valleyTrail',fn(pose)));
 }
 for(const [x,z] of [[-232,0],[159,0],[0,-145],[0,144]])assert.ok(!trailSupports('valleyTrail',tractorFootprint({x,z,angle:0})));
 const s=freshState();s.tractor={area:'valleyTrail',x:70,z:-37,angle:0,fuel:61,trailer:true,cargo:'pacoca'};
 assert.ok(recoverTractorOnce(s));assert.equal(s.tractor.fuel,61);assert.equal(s.tractor.cargo,'pacoca');assert.equal(s.tractor.area,'farm');assert.ok(!recoverTractorOnce(s));
});
test('mapa projeta posição local e ancora o interior na porta',async()=>{
 const {atlasPosition}=await import('./valley-map.js');
 const state={player:{x:2,z:3}};
 assert.deepEqual(atlasPosition(state,{id:'farm'}),[157,210]);
 assert.deepEqual(atlasPosition(state,{id:'village'}),[242,159]);
 assert.deepEqual(atlasPosition(state,{id:'house',portals:[{to:'farm',spawn:[2,3]}]}),[157,210]);
 assert.deepEqual(atlasPosition(state,{id:'lake'}),[134,61]);
});
test('a atualização prioriza o progresso da edição oficial',async()=>{
 const {openValleySave,ORIGINAL_SAVE_KEY}=await import('./fox-save-transfer.js');
 const a=freshState(),b=freshState();a.money=410;b.money=500;
 const store=new Map([[FOX_SAVE_KEY,JSON.stringify(a)],[ORIGINAL_SAVE_KEY,JSON.stringify(b)]]);
 assert.equal(openValleySave({getItem:k=>store.get(k)},validSave).data.money,410);
});
test('recuperação da caminhonete no precipício preserva a carga e é idempotente',()=>{
 const s=freshState();Object.assign(truck(s),{area:'valleyTrail',x:70,z:-37,angle:0,bed:['wood','turnip']});
 assert.ok(restorePickup(s));assert.deepEqual(s.pickup.bed,['wood','turnip']);
 assert.equal(s.pickup.area,'farm');assert.ok(!restorePickup(s));
});
