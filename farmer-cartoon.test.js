import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createFarmer} from './farmer-art.js';
const noop=()=>{},context=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
globalThis.document={createElement(){return{width:0,height:0,getContext:()=>context}}};
const sheet=root=>{const x=[];root.traverse(o=>{if(o.isMesh)x.push(o)});return x};
test('reference explorer outfit is actual game geometry and uses independent data textures',()=>{
 const a=createFarmer(new T.Scene());
 for(const name of ['avatar-hat-cap','avatar-rolled-sleeve-and-glove','avatar-leather-boot','avatar-cargo-pocket','continuous-overalls-and-trousers'])assert.ok(a.farmer.getObjectByName(name),name);
 const material=sheet(a.farmer).flatMap(o=>Array.isArray(o.material)?o.material:[o.material]);
 for(const name of ['olive-backwards-cap','explorer-pack-canvas','caramel-leather','cuffed-brown-leather','aged-brass'])
  assert.ok(material.some(m=>m.name===name),name);
 for(const m of material.filter(x=>['olive-backwards-cap','explorer-pack-canvas','caramel-leather'].includes(x.name))){
  assert.equal(m.map.colorSpace,T.SRGBColorSpace);assert.equal(m.bumpMap.colorSpace,T.NoColorSpace);assert.notEqual(m.map,m.bumpMap);
 }
});
test('custom profiles still switch hats, dress, coats, sleeves and colors without resetting movement',()=>{
 const a=createFarmer(new T.Scene());const [hip]=a.legs,model=a.farmer.getObjectByName('continuous-overalls-and-trousers'),skeleton=model.skeleton;
 hip.rotation.x=.61;a.knees[0].rotation.x=-.29;a.eyes[0].scale.y=.021;
 const identity=a.setAppearance({sex:'female',hat:'straw',outfit:'dress',hairColor:'#562e4a',shirtColor:'#bb7070',clothesColor:'#303f49'});
 assert.equal(identity.clothesColor,'#303f49');assert.equal(a.farmer.getObjectByName('avatar-hat-straw').visible,true);
 assert.equal(a.farmer.getObjectByName('avatar-hat-cap').visible,false);assert.equal(a.farmer.getObjectByName('avatar-country-dress').visible,true);
 assert.equal(model.material[1].color.getHexString(),'303f49');assert.equal(model.skeleton,skeleton);
 assert.equal(hip.rotation.x,.61);assert.equal(a.knees[0].rotation.x,-.29);assert.equal(a.eyes[0].scale.y,.021);
 a.farmer.updateMatrixWorld(true);model.skeleton.update();assert.ok(model.skeleton.boneMatrices.every(Number.isFinite));
 assert.ok(sheet(a.farmer).every(o=>Object.values(o.geometry.attributes).every(a=>a.array.every(Number.isFinite))));
});
