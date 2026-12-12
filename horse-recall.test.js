import test from 'node:test';
import assert from 'node:assert/strict';
import {createHorseRecall,planHorseRecall} from './horse-recall.js';
import {collisionField} from './vehicle-collisions.js';
import {horseFootprint} from './horse-movement.js';

const footprint=p=>horseFootprint(p,.7);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function setup(solids,h,player){
 const field=collisionField(solids,[-25,25,-25,25]),fieldAt=()=>field, unit=createHorseRecall();
 const plan=()=>planHorseRecall(h,player,fieldAt,footprint);
 const route=plan();assert.ok(route.path,'clear continuous route');unit.start(route.path,'farm',player);
 return {unit,step:(area='farm')=>unit.update(1/60,h,player,area,fieldAt,footprint,plan),field};
}

test('starts from its existing position, runs and brakes at mounting distance',()=>{
 const h={x:-10,z:0,angle:Math.PI/2,area:'farm'},player={x:0,z:0},before={...h};
 const {unit,step}=setup([],h,player); assert.deepEqual(h,before);
 let moving=0,stride=0;
 for(let i=0;i<470&&unit.active;i++){const old={...h},r=step();if(r?.moving)moving++;stride=Math.max(stride,r?.stride||0);assert.ok(gap(old,h)<=.14)}
 assert.ok(moving>65);assert.ok(stride>.8);assert.ok(gap(h,player)>1.45&&gap(h,player)<2.4);assert.equal(unit.active,false);
});

test('picks a continuous detour around a tree with no footprint penetration',()=>{
 const h={x:-9,z:0,angle:Math.PI/2,area:'farm'},player={x:0,z:0};
 const {unit,step,field}=setup([{x:-4,z:0,r:1.4}],h,player);
 let detour=0;
 for(let i=0;i<780&&unit.active;i++){step();detour=Math.max(detour,Math.abs(h.z));assert.ok(field.allows(footprint(h),[],{strict:true}))}
 assert.ok(detour>1.8);assert.ok(gap(h,player)<2.4);
});

test('replans for a moving player, but never moves to another area',()=>{
 const h={x:-10,z:0,angle:Math.PI/2,area:'farm'},player={x:0,z:0}, {unit,step}=setup([],h,player);
 for(let i=0;i<40;i++)step();
 player.z=5;
 for(let i=0;i<550&&unit.active;i++)step();
 assert.ok(gap(h,player)<2.4);
 const fresh=setup([],h,player);
 const before={...h};fresh.step('lake');assert.deepEqual(h,before);assert.equal(fresh.unit.active,false);
});

test('backs out when the muzzle starts against an obstacle',()=>{
 const h={x:-8,z:0,angle:Math.PI/2,area:'farm'},player={x:-13,z:0}, {unit,step,field}=setup([{x:-6.6,z:0,r:.48}],h,player);
 assert.equal(field.allows(footprint(h),[]),false);
 for(let i=0;i<620&&unit.active;i++)step();
 assert.ok(field.allows(footprint(h),[]));assert.ok(gap(h,player)<2.4);
});
