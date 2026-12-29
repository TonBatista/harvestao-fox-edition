import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {applyRelief} from './valley-terrain.js';
import {addStreetDetails} from './village-street-details.js';
import {pavement,pavingLift} from './village-streets.js';
import {VILLAGE_BOUNDS,villageWalkHeight} from './village-layout.js';
import {square} from './santa-cruz.js';
test('Iluminação da rua sul acompanha uma única vez o desnível de 1,20 m',()=>{
 const root=new T.Group(),fixed=new T.Group(),dynamic=new T.Group();
 root.add(fixed,dynamic);
 const region={id:'village',root,fixed,dynamic,bounds:VILLAGE_BOUNDS,colliders:[],interactions:[],update(){}};
 applyRelief(region);
 addStreetDetails(region,pavement,pavingLift);
 for(let i=0;i<30;i++)region.update(.05,i*.05);
 const lamps=dynamic.children.filter(o=>o.userData.nightLamp);
 assert.equal(lamps.length,2);
 for(const lamp of lamps){
  const {x,y,z}=lamp.position;
  assert.equal(pavement(x,z).kind,'walk');
  assert.equal(y,villageWalkHeight(x,z)+.043);
  assert.ok(region.colliders.some(c=>c.x===x&&c.z===z));
  assert.equal(lamp.children.find(o=>o.material===lamp.userData.nightLamp.material).position.y,lamp.userData.nightLamp.height);
 }
});
test('Os oito postes da praça têm luz e base na mesma calçada',()=>{
 const noop=()=>{},dynamic=new T.Group(),poles=[];
 square({dynamic,tree:noop,house:noop,sign:noop,interact:noop,box:()=>new T.Group(),cyl:noop,ball:noop,beam:noop,solid:noop,plant:noop,animate:noop,roundSolid:(x,z)=>poles.push([x,z])},{},(x,z)=>pavingLift(pavement(x,z)?.kind));
 assert.equal(poles.length,8);
 poles.forEach(([x,z],i)=>{
  assert.equal(pavement(x,z)?.kind,'walk');
  assert.deepEqual(dynamic.children[i].position.toArray(),[x+.47,.043,z]);
 });
});
