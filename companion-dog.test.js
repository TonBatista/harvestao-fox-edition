import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createCompanionDog,findDogPath,dogSegmentClear} from './companion-dog.js';
const make=()=>{const scene=new T.Scene(),state={money:900};return{scene,state,dog:createCompanionDog(scene,state)}};
const wall=(x,z)=>Math.abs(x)<.31&&Math.abs(z)<1.1;
test('Caramelo has bounded batched geometry, expressive animation and safe disposal',()=>{const{scene,state,dog}=make();assert.equal(state.money,900);assert.equal(state.companion.name,'Caramelo');let meshes=0;dog.root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes<=12);for(let i=0;i<300;i++){dog.update(1/60,{player:{x:i*.018,z:Math.sin(i/100),angle:Math.PI/2},area:'farm'});dog.root.updateMatrixWorld(true);dog.root.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite));if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))})}assert.ok(dog.root.visible);dog.dispose();assert.equal(dog.root.children.length,0);assert.equal(scene.children.length,0)});
test('bounded path search routes around obstacles instead of cutting through a wall',()=>{const start={x:-2,z:0},goal={x:2,z:0},path=findDogPath(start,goal,wall);assert.ok(path.length>2);let previous=start;for(const next of path){assert.ok(dogSegmentClear(previous,next,wall));previous=next}assert.deepEqual(path.at(-1),goal);assert.deepEqual(findDogPath(start,{x:0,z:0},wall),[]);assert.deepEqual(findDogPath(start,goal,wall,{maxNodes:1}),[])});
test('the walking companion follows around a barrier without stepping inside it',()=>{const{dog}=make();let player={x:-2,z:0,angle:0};dog.travel({player,area:'farm',blocked:wall});player={x:2.5,z:0,angle:0};assert.ok(dog.whistle());for(let i=0;i<360;i++){dog.update(1/60,{player,area:'farm',blocked:wall});assert.equal(wall(dog.status.x,dog.status.z),false)}assert.ok(Math.hypot(dog.status.x-2.9,dog.status.z+1.15)<.35);dog.dispose()});
function follow(fps,driving=false){const{dog}=make();dog.travel({player:{x:0,z:0,angle:Math.PI/2},area:'farm'});dog.whistle();for(let i=0;i<fps*5;i++){const t=(i+1)/fps;dog.update(1/fps,{player:{x:t*(driving?6:2.4),z:0,angle:Math.PI/2},area:'farm',driving})}const status=dog.status;dog.dispose();return status}
test('fixed-step follow is consistent across frame rates and catches up with the tractor',()=>{const a=follow(30),b=follow(60);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.14);const fast=follow(30,true);assert.ok(30-fast.x<4.8);assert.ok(30-fast.x>1);assert.ok(Number.isFinite(fast.angle))});
test('Caramelo waits outside public interiors, responds on return and enters only the farmhouse',()=>{
 const {dog}=make(),player={x:0,z:0,angle:0},blocked=(x,z)=>z<-.5;
 assert.ok(dog.travel({player,area:'farm',blocked}));
 const waiting={x:dog.status.x,z:dog.status.z};
 assert.equal(dog.travel({player,area:'clinic',blocked}),false);
 assert.equal(dog.root.visible,false);assert.equal(dog.status.mode,'waiting');
 assert.equal(dog.whistle(),false);
 assert.ok(dog.travel({player,area:'farm',blocked}));
 assert.equal(dog.status.x,waiting.x);assert.equal(dog.status.z,waiting.z);
 assert.ok(dog.whistle(),'whistle works immediately upon returning outdoors');
 assert.ok(dog.travel({player,area:'house',blocked}));
 assert.equal(blocked(dog.status.x,dog.status.z),false);assert.equal(dog.status.area,'house');
 assert.ok(dog.root.visible);dog.dispose();
});
test('resting Caramelo breathes and looks around without sliding; pause freezes the pose',()=>{
 const {dog,state}=make(),player={x:0,z:0,angle:0};
 dog.travel({player,area:'farm'});
 const original=JSON.stringify(state),position=dog.root.position.clone();
 const body=dog.root.getObjectByName('dog-body'),head=dog.root.getObjectByName('dog-head');
 const heights=new Set(),looks=new Set();
 for(let i=0;i<60;i++){
  dog.update(1/60,{player,area:'farm'});
  heights.add(body.position.y);looks.add(head.rotation.y);
  assert.ok(dog.root.position.equals(position),'idle must not move the collision root');
  assert.equal(dog.status.moving,false);
 }
 assert.ok(heights.size>20,'breathing continues during roaming rest');
 assert.ok(looks.size>20,'head does not freeze during roaming rest');
 const pose=[body.position.y,head.rotation.y];
 dog.update(0,{player,area:'farm'});
 assert.deepEqual([body.position.y,head.rotation.y],pose);
 assert.equal(JSON.stringify(state),original,'animation does not change saved identity');dog.dispose();
});
test('after walking Caramelo settles his paws while idle blinking continues',()=>{
 const {dog}=make(),player={x:2,z:0,angle:0};
 dog.travel({player:{x:-2,z:0,angle:0},area:'farm'});dog.whistle();
 const legs=[];dog.root.traverse(o=>{if(o.name==='dog-leg')legs.push(o)});
 let walked=false;
 for(let i=0;i<390;i++){
  dog.update(1/60,{player,area:'farm'});
  if(legs.some(l=>Math.abs(l.rotation.x)>.1))walked=true;
 }
 assert.ok(walked);assert.ok(legs.every(l=>Math.abs(l.rotation.x)<.02));
 const eyes=dog.root.getObjectByName('dog-eyes');let blinked=false;
 for(let i=0;i<360;i++){
  dog.update(1/60,{player,area:'house',indoors:true});
  if(eyes.scale.y<.3)blinked=true;
 }
 assert.ok(blinked);dog.dispose();
});
test('defence only repels nearby threats once, pauses safely and expires without harming wildlife',()=>{const{dog}=make(),player={x:0,z:0,angle:0};dog.update(1/60,{player,area:'mountain'});const snake={id:'cobra-1',speciesId:'snake',x:1,z:.5,area:'mountain'};assert.equal(dog.defend({...snake,speciesId:'sabia'}),false);assert.equal(dog.defend({...snake,x:20}),false);assert.equal(dog.defend(snake),true);assert.equal(dog.defend(snake),false);assert.equal(dog.repels('cobra-1'),true);assert.equal(dog.status.guarding,true);assert.equal(dog.status.barkSerial,1);for(let i=0;i<100;i++)dog.update(0,{player,area:'mountain'});assert.equal(dog.status.guarding,true);for(let i=0;i<240;i++)dog.update(1/60,{player,area:'mountain'});assert.equal(dog.status.guarding,false);assert.equal(dog.repels('cobra-1'),true);for(let i=0;i<500;i++)dog.update(1/60,{player,area:'mountain'});assert.equal(dog.repels('cobra-1'),false);assert.equal(dog.defend(snake),true);assert.equal(dog.status.barkSerial,2);dog.travel({player,area:'house'});assert.equal(dog.status.guarding,false);assert.equal(dog.repels('cobra-1'),false);dog.dispose()});
