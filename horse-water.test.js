import test from 'node:test';
import assert from 'node:assert/strict';
import {farmFootprints,migrateFarmLayout,ownedFarmObjects,applyFarmLayout,validFarmLayout} from './farm-customization.js';
import {commissionHorseBuilding,economyState} from './rural-economy.js';
import {freshState,validSave} from './simulation.js';

test('an existing stable gets one trough near its own position, for free',()=>{
 const s=freshState(false);const e=economyState(s);e.stable=true;
 s.farmLayout={stable:{x:10,z:7,angle:Math.PI/2}};const old={...s.farmLayout.stable},money=s.money;
 migrateFarmLayout(s);const water={...s.farmLayout.horseWater};
 assert.ok(Math.hypot(water.x-old.x,water.z-old.z)<8);
 assert.equal(s.money,money); assert.deepEqual(s.farmLayout.stable,old);
 assert.ok(farmFootprints(s).some(p=>p.farmObject==='horseWater'));
 assert.ok(ownedFarmObjects(s).some(p=>p.id==='horseWater'));
 assert.equal(validFarmLayout(s.farmLayout),true);
 assert.ok(validSave(JSON.parse(JSON.stringify(s))));
 migrateFarmLayout(s);assert.deepEqual(s.farmLayout.horseWater,water);
});

test('the default and legacy stable positions remain valid with the automatically placed trough',()=>{
 for(const pose of [{x:22,z:12,angle:0},{x:23.5,z:22.5,angle:0}]){
  const s=freshState(false);economyState(s).stable=true;s.farmLayout={stable:pose};
  const draft=structuredClone(migrateFarmLayout(s));
  const result=applyFarmLayout(s,draft);
  assert.equal(result.ok,true,result.message);
 }
});

test('purchasing from the carpenter adds a separate trough without another charge',()=>{
 const s=freshState(false);s.money=1500;s.lumber=30;
 assert.equal(ownedFarmObjects(s).some(p=>p.id==='horseWater'),false);
 assert.equal(commissionHorseBuilding(s,'stable').changed,true);
 assert.equal(s.money,300);assert.equal(s.lumber,5);
 const stable=structuredClone(s.farmLayout.stable),draft=structuredClone(s.farmLayout);
 draft.horseWater={x:12,z:6,angle:Math.PI/2};
 const result=applyFarmLayout(s,draft);
 assert.equal(result.ok,true,result.message);
 const reloaded=JSON.parse(JSON.stringify(s));migrateFarmLayout(reloaded);
 assert.deepEqual(reloaded.farmLayout.stable,stable);
 assert.deepEqual(reloaded.farmLayout.horseWater,draft.horseWater);
 const moveStable=structuredClone(reloaded.farmLayout);moveStable.stable={x:22,z:10,angle:Math.PI/2};
 assert.equal(applyFarmLayout(reloaded,moveStable).ok,true);
 assert.deepEqual(reloaded.farmLayout.horseWater,draft.horseWater);
 assert.equal(commissionHorseBuilding(s,'stable').changed,false);
});
