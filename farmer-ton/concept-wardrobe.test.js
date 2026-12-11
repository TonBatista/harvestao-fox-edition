import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../three.module.js';
import {applyProfile,DEFAULT_PROFILE,migrateProfile} from '../profile-rules.js';
import {createConceptMaterial,installConceptWardrobe,parseHfxAvatar,selectConceptAssets} from './concept-wardrobe.js';
function fixture(role='cloth'){
 const positions=Float32Array.of(0,0,0,1,0,0,0,1,0),normals=Int8Array.of(0,0,127,0,0,0,127,0,0,0,127,0);
 const rgb=Uint8Array.of(93,124,117,0,93,124,117,0,93,124,117,0),joints=new Uint8Array(12),weights=Uint8Array.of(255,0,0,0,255,0,0,0,255,0,0,0);
 const blob=new TextEncoder().encode(JSON.stringify({vertexCount:3,indexCount:3,groups:[{start:0,count:3,role}],bounds:{min:[0,0,0],max:[1,1,0]}}));
 const offset=8+Math.ceil(blob.length/4)*4;
 const buffer=new ArrayBuffer(offset+90);
 const h=new DataView(buffer);h.setUint32(0,0x48465831);h.setUint32(4,blob.length,true);
 new Uint8Array(buffer,8,blob.length).set(blob);
 new Float32Array(buffer,offset,9).set(positions);new Int8Array(buffer,offset+36,12).set(normals);
 new Uint8Array(buffer,offset+48,12).set(rgb);new Uint8Array(buffer,offset+60,12).set(joints);new Uint8Array(buffer,offset+72,12).set(weights);
 new Uint16Array(buffer,offset+84,3).set([0,1,2]);return buffer;
}
test('compact HFX attributes retain normals, linear shade, weights and groups',()=>{
 const parsed=parseHfxAvatar(fixture());
 assert.equal(parsed.attributes.position.count,3);
 assert.equal(parsed.attributes.color.itemSize,3);
 assert.equal(parsed.attributes.normal.getZ(0),1);
 assert.equal(parsed.attributes.skinWeight.getX(0),1);
 assert.equal(parsed.attributes.skinIndex.getX(1),0);
 assert.ok(Math.abs(parsed.attributes.color.getX(0)-93/255)<1e-7);
 assert.deepEqual(parsed.groups,[{start:0,count:3,materialIndex:0}]);
 assert.throws(()=>parseHfxAvatar(fixture().slice(0,-5)));
 assert.throws(()=>parseHfxAvatar(fixture('unexpected')));
});
test('outfit and gender drive seasonal assets, while legacy clothes and cuts remain selectable',()=>{
 for(const [id,filename] of [['summer','summer'],['winter-concept','winter'],['rain','rain'],['camping','camping']]){
  for(const sex of ['female','male']){
   assert.equal(selectConceptAssets({outfit:id,sex}).outfit,filename+'-'+sex);
   assert.equal(selectConceptAssets({outfit:id,sex}).head,sex==='female'?'head-female-hat':'head-male-bare');
   assert.equal(selectConceptAssets({outfit:id,sex,hat:'none'}).head,'head-'+sex+'-bare');
   assert.equal(selectConceptAssets({outfit:id,sex,hairstyle:'bob'}).head,null);
   assert.equal(selectConceptAssets({outfit:id,sex,hat:'none'}).matchingHat,false);
  }
 }
 assert.equal(selectConceptAssets({sex:'female',outfit:'dress'}).head,'head-female-cap');
 assert.equal(selectConceptAssets({sex:'female',outfit:'overalls',hat:'straw'}).head,'head-female-hat');
 assert.equal(selectConceptAssets({sex:'female',outfit:'overalls',hat:'beanie'}).head,'head-female-hat');
 assert.equal(selectConceptAssets({sex:'male',outfit:'winter'}).outfit,null);
});
test('changing outfit and colors preserves old farming progress and reload values',()=>{
 const state={profile:{...DEFAULT_PROFILE},plots:[{id:'my-turnip'}],money:84};
 applyProfile(state,{...state.profile,sex:'female',outfit:'winter-concept',hairColor:'#cfad6a',shirtColor:'#323299',clothesColor:'#aa335d',hairColorCustom:true,shirtColorCustom:true,clothesColorCustom:true});
 const loaded=JSON.parse(JSON.stringify(state));
 migrateProfile(loaded);
 assert.equal(loaded.profile.outfit,'winter-concept');assert.equal(loaded.profile.hairColor,'#cfad6a');
 assert.equal(loaded.profile.hairColorCustom,true);assert.equal(loaded.profile.shirtColor,'#323299');assert.equal(loaded.profile.clothesColor,'#aa335d');
 assert.deepEqual(loaded.plots,state.plots);assert.equal(loaded.money,84);
});
test('runtime switches by monotonically increasing revision and updates palette without reloading',async()=>{
 const group=new T.Group(),skeleton=new T.Skeleton([new T.Bone()]),m=new T.Matrix4();
 const pending=new Map(),log=[];
 const res=installConceptWardrobe(group,skeleton,m,{onReady:v=>log.push(v),load:name=>new Promise(resolve=>pending.set(name,resolve))});
 const initial=res.apply({sex:'male',outfit:'summer'});
 const latest=res.apply({sex:'male',outfit:'rain'});
 pending.get('rain-male')(fixture());pending.get('head-male-bare')(fixture('hair'));
 await latest;
 assert.ok(group.getObjectByName('fox-concept-outfit-rain-male')?.visible);
 const mesh=group.getObjectByName('fox-concept-outfit-rain-male');
 await res.apply({sex:'male',outfit:'rain',clothesColor:'#1122bb',hairColor:DEFAULT_PROFILE.hairColor,hairColorCustom:true});
 assert.equal(group.getObjectByName('fox-concept-outfit-rain-male'),mesh);
 assert.equal(mesh.material[0].userData.palette.tint.value.getHexString(),'1122bb');
 assert.equal(mesh.material[0].userData.palette.strength.value,1);
 assert.equal(group.getObjectByName('fox-concept-head-head-male-bare').material[0].userData.palette.strength.value,1);
 assert.equal(createConceptMaterial('fixed').userData.palette,undefined);
 await res.apply({sex:'male',outfit:'rain'},false);
 assert.equal(group.children.length,0);
 void initial;
});
test('installed HFX binaries validate with 28-joint compact rig',t=>{
 const path=new URL('./wardrobe-assets/',import.meta.url);
 if(!fs.existsSync(path)){t.skip('Build asset bundle separately.');return;}
 const assets=fs.readdirSync(path).filter(name=>/\.bin$/.test(name));
 assert.ok(assets.length===11||assets.length===12);
 for(const n of assets){
  const b=fs.readFileSync(new URL(n,path)),g=parseHfxAvatar(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
  assert.ok(g.attributes.position.count<10_000,n);
  if(n.startsWith('head-female'))assert.equal(g.userData.maxJoint,27,n);
 }
});
