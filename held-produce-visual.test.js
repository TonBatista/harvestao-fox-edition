import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as T from './three.module.js';
import {barnCareDisplay} from './region-interiors.js';
const source=fs.readFileSync(new URL('./world.js', import.meta.url),'utf8');
const heldCode=source.slice(source.indexOf('const carried=new T.Group();'),source.indexOf('const target=new T.Mesh(new T.PlaneGeometry(1.18'));
function heldModel(state){
  const fixture=(type)=>(p,color,x,y,z,a,b,c)=> {
    const obj=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshBasicMaterial({color}));
    obj.name=type;obj.position.set(x,y,z);p.add(obj);return obj;
  };
  const body=new T.Group(),sandbox={T,body,state,renderDirty:false,renderer:{shadowMap:{}},heldArtId:x=>x,ball:fixture('ball'),box:fixture('box')};
  vm.runInNewContext(heldCode+'\nthis.updateHeld=heldModel;',sandbox);
  return {carried:body.getObjectByName('held-item-model'),update:sandbox.updateHeld};
}
test('the collected egg is a single silhouette and disappears when put away',()=>{
 const state={held:'egg'},view=heldModel(state);
 view.update();
 assert.deepEqual(view.carried.children.map(x=>x.name),['ball']);
 assert.deepEqual(view.carried.children[0].position.toArray(),[0,0,0]);
 state.held=null;view.update();
 assert.equal(view.carried.children.length,0);
});
test('the barn does not draw a second hay bale while the player carries hay',()=>{
 const state={held:null,carryingHay:false,player:{x:2,z:3,angle:1}},view=heldModel(state),dynamic=new T.Group(),updates=[];
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({clearRect(){}})})};
 try{barnCareDisplay({dynamic,animate:f=>updates.push(f),box:()=>assert.fail('barn spawned a second hay bale')},state,[],[]);}
 finally{globalThis.document=original;}
 assert.equal(dynamic.children.length,1,'only the animal status cards belong to the barn display');
 for(const value of [true,false]){
   state.carryingHay=value;view.update();updates[0](.2);
   assert.equal(dynamic.children.length,1);
   assert.equal(view.carried.children.length,value?7:0);
 }
});
