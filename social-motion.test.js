import test from 'node:test';
import assert from 'node:assert/strict';
import {socialMotion} from './social-motion.js';
import {migrateAnimalCare,pickHay,feedAnimal,petAnimal} from './animal-care.js';
import {harvestAnimal} from './rural-economy.js';
import {hoofCycle} from './canela04.js';
test('apoio linear compensa deslocamento no eixo do casco',()=>{
 for(const [t,g] of [[0,0],[1,0],[1,1]]){
  const hold=.59-.09*t-.12*g,travel=2*.72*(.39+.135*t+.135*g);
  const zero=g*.47;
  for(let i=1;i<20;i++){
   const [angle,lift]=hoofCycle(0,zero+i*hold/20,t,g);
   assert.equal(lift,0);
   assert.ok(Math.abs(.72*Math.sin(angle)-travel*(i/20-.5))<1e-6);
  }
 }
});
test('gestos finitos, sem efeitos ao voltar ao repouso',()=>{
 for(const k of ['pet','whistle','level','feed']){
  assert.equal(socialMotion(k,0),null);assert.equal(socialMotion(k,1),null);
  for(let i=1;i<50;i++)assert.ok(Object.values(socialMotion(k,i/50)).every(Number.isFinite));
 }
});
test('leite, lã e carinho persistem uma vez na recarga',()=>{
 for(const [id,tool,item] of [['mimosa','milker','milk'],['nuvem','shears','wool']]){
 let s={year:1,day:8,season:0,held:null,packedTools:[tool],gathered:{'rural-economy':{tools:{[tool]:true}}},tool};
 migrateAnimalCare(s);assert.ok(petAnimal(s,id).changed);pickHay(s);assert.ok(feedAnimal(s,id).changed);
 assert.ok(harvestAnimal(s,id).changed);assert.equal(s.held,item);
 s=JSON.parse(JSON.stringify(s));migrateAnimalCare(s);assert.equal(s.held,item);s.held=null;
 assert.ok(!harvestAnimal(s,id).changed);assert.ok(!petAnimal(s,id).changed);
 }
});
