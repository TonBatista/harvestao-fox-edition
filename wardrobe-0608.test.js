import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_PROFILE,migrateProfile,applyProfile} from './profile-rules.js';
import {atelierSelection} from './farmer-ton/atelier.js';
test('only the atelier renders old profiles; progress, palette and compatible clothing survive migration',()=>{
 const state={money:987,inventory:['turnip'],profile:{playerName:'Ton',avatarModel:'classic',avatarAccessory:'bandana',hairstyle:'bob',sex:'female',hat:'bucket',outfit:'winter',hairColor:'#662200',clothesColor:'#347a9b'}};
 const p=migrateProfile(state);
 assert.equal(p.outfit,'winter-concept');assert.equal(p.sex,'female');assert.equal(p.hat,'bucket');assert.equal(p.clothesColor,'#347a9b');
 for(const k of ['avatarModel','hairstyle','avatarAccessory'])assert.ok(!Object.hasOwn(p,k));
 assert.equal(state.money,987);assert.deepEqual(state.inventory,['turnip']);
 assert.equal(atelierSelection(p).body,'Fazendeira_Inverno.glb');
});
test('every catalog outfit can be worn with every separate hat, original cap or no hat',()=>{
 for(const sex of ['male','female'])for(const outfit of ['overalls','summer','winter-concept','rain','camping']){
   const base=atelierSelection({sex,outfit,hat:'none'});
   assert.equal(base.accessory,null);assert.equal(base.embedded,false);
   for(const hat of ['cap','straw','beanie','ushanka','bucket','reversecap','fieldcap']){
     const mix=atelierSelection({sex,outfit,hat});assert.equal(mix.body,base.body);assert.ok(mix.accessory.endsWith('.glb'));assert.equal(mix.embedded,false);
   }
 }
});
test('hat, clothing and hair colors persist independently and invalid colors do not change the profile',()=>{
 const st={profile:{...DEFAULT_PROFILE}};
 const r=applyProfile(st,{...st.profile,hat:'ushanka',outfit:'rain',hatColor:'#aabbcc',clothesColor:'#123456',hairColor:'#667788',hatColorCustom:true});
 assert.ok(r.ok&&r.changed);
 const s=JSON.parse(JSON.stringify(st));migrateProfile(s);
 assert.deepEqual([s.profile.hatColor,s.profile.clothesColor,s.profile.hairColor],['#aabbcc','#123456','#667788']);
 assert.equal(s.profile.hatColorCustom,true);
 const before=JSON.stringify(s);assert.equal(applyProfile(s,{...s.profile,hatColor:'blue'}).changed,false);assert.equal(JSON.stringify(s),before);
});

import {Scene} from './three.module.js';
import {createAvatarRig,installTonFarmer} from './farmer-ton/rig.js';
test('new pose rig works during loading with no legacy avatar mesh',async()=>{
 const rig=installTonFarmer(createAvatarRig(new Scene()),null,{avatarModel:'classic'});
 await rig.avatarReady;
 for(let i=0;i<14;i++)rig.syncTonPose(false,null,{time:i/30,dt:1/30,gait:i*.2,motion:.9,runBlend:1});
 let visible=0;rig.farmer.traverseVisible(o=>{if(o.isMesh)visible++;});
 assert.equal(visible,0);assert.equal(rig.farmer.userData.tonModelActive,true);
});

test('braid visibility survives reload, binary validation and character swaps',()=>{
 const st={money:942,profile:{...DEFAULT_PROFILE,sex:'female',playerName:'Ton'}};
 assert.equal(migrateProfile(st).braids,true);
 assert.equal(applyProfile(st,{...st.profile,braids:false}).changed,true);
 assert.equal(applyProfile(st,{...st.profile,sex:'male'}).changed,true);
 assert.equal(applyProfile(st,{...st.profile,sex:'female'}).changed,true);
 const saved=JSON.parse(JSON.stringify(st));
 assert.equal(migrateProfile(saved).braids,false);
 assert.equal(saved.profile.playerName,'Ton');assert.equal(saved.money,942);
 assert.equal(applyProfile(saved,{...saved.profile,braids:'false'}).ok,undefined);
 assert.equal(saved.profile.braids,false);
});
