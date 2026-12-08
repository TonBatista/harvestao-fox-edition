import test from 'node:test';
import assert from 'node:assert/strict';
import {ANIMALS,migrateAnimalCare,pickHay,returnHay,feedAnimal,useChickenSilo,petAnimal,animalStatus,advanceAnimalDay} from './animal-care.js?v=0.28';
const fresh=()=>({version:2,year:1,season:0,day:1,held:null});
test('old saves receive eight independent care records without losing the legacy feeding day',()=>{const s=fresh();s.animalCare={feedDay:'1-0-1',lastPet:'Mimosa'};migrateAnimalCare(s);assert.equal(ANIMALS.length,8);assert.equal(s.version,2);for(const a of ANIMALS){assert.equal(animalStatus(s,a.id).fed,true);assert.equal(animalStatus(s,a.id).happiness,50)}assert.equal(animalStatus(s,'mimosa').petted,false)});
test('one free hand portion feeds only its matching station and cannot be reused',()=>{const s=fresh();s.held='turnip';assert.equal(pickHay(s).changed,false);s.held=null;assert.equal(pickHay(s).changed,true);assert.equal(pickHay(s).changed,false);assert.equal(feedAnimal(s,'missing').changed,false);assert.equal(s.carryingHay,true);assert.equal(feedAnimal(s,'mimosa').changed,true);assert.equal(s.carryingHay,false);assert.equal(animalStatus(s,'mimosa').happiness,58);assert.equal(animalStatus(s,'estrela').hungry,true);assert.equal(feedAnimal(s,'estrela').changed,false);pickHay(s);assert.equal(feedAnimal(s,'mimosa').changed,false);assert.equal(s.carryingHay,true);assert.equal(returnHay(s).changed,true);assert.equal(returnHay(s).changed,false)});
test('daily petting rewards once, requires free hands, and survives saving',()=>{let s=fresh();pickHay(s);assert.equal(petAnimal(s,'nuvem').changed,false);returnHay(s);assert.equal(petAnimal(s,'nuvem').changed,true);assert.equal(petAnimal(s,'nuvem').changed,false);s=JSON.parse(JSON.stringify(s));migrateAnimalCare(s);assert.equal(animalStatus(s,'nuvem').petted,true);assert.equal(animalStatus(s,'nuvem').happiness,53)});
test('sleep penalizes only hungry animals once and tomorrow starts hungry, including across a year',()=>{const s=fresh();s.year=2;s.season=3;s.day=30;pickHay(s);feedAnimal(s,'mimosa');assert.equal(advanceAnimalDay(s).changed,true);assert.equal(animalStatus(s,'mimosa').happiness,58);assert.equal(animalStatus(s,'estrela').happiness,40);assert.equal(advanceAnimalDay(s).changed,false);s.year=3;s.season=0;s.day=1;assert.equal(animalStatus(s,'mimosa').hungry,true);pickHay(s);assert.equal(feedAnimal(s,'mimosa').changed,true);assert.equal(animalStatus(s,'mimosa').happiness,66)});
test('malformed care is normalized and happiness stays in range',()=>{const s=fresh();s.held='turnip';s.carryingHay=true;s.animalCare={schema:1,animals:{mimosa:{happiness:999,fedDay:7},estrela:{happiness:-3}}};migrateAnimalCare(s);assert.equal(s.carryingHay,false);assert.equal(animalStatus(s,'mimosa').happiness,100);assert.equal(animalStatus(s,'estrela').happiness,0);assert.equal(animalStatus(s,'mimosa').fed,false);s.held=null;for(const a of ANIMALS){pickHay(s);feedAnimal(s,a.id);petAnimal(s,a.id);assert.ok(animalStatus(s,a.id).happiness<=100)}});

test('galinheiro: silo devolve só a porção em mãos; milho abastece o pote da galinha',()=>{
 const s=fresh();
 s.inventory=['egg','chickenFeed'];
 assert.ok(useChickenSilo(s).changed);assert.equal(s.held,'chickenFeed');
 assert.ok(useChickenSilo(s).changed);assert.equal(s.held,null);
 assert.deepEqual(s.inventory,['egg','chickenFeed']);
 s.held='corn';assert.equal(useChickenSilo(s).changed,false);assert.equal(s.held,'corn');
 assert.ok(feedAnimal(s,'pipoca').changed);assert.equal(s.held,null);assert.ok(animalStatus(s,'pipoca').fed);
 assert.equal(animalStatus(s,'pacoca').fed,false);
});
