import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {horseVisual} from './animal-visuals.js';
import {HORSE_MANES,HORSE_COATS,HORSE_HAIR_COLORS,HORSE_TYPES,HORSE_FEET,HARAS_PRESETS,PONY_HEIGHT,horseAppearance,selectHorseAppearance} from './horse-appearance.js';
import {economyState,mountRuralEconomy} from './rural-economy.js';
import {freshState,validSave} from './simulation.js';
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});
const bytes=fs.readFileSync(new URL('./Cavalo_Haras_Unificado.glb',import.meta.url));
const source=()=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const skin=model=>{let m;model.traverse(o=>{if(o.isSkinnedMesh)m=o});return m};
const style={head:0,legs:[0,0,0,0,0,0,0,0]};
test('one actual skinned mesh and rig, eight blend shapes and all original clips',async()=>{
 const src=await source(),body=skin(src.scene);assert.ok(body);assert.equal(src.animations.length,3);assert.equal(body.morphTargetInfluences.length,8);
 for(const m of HORSE_MANES.filter(x=>x.morph))assert.ok(Number.isInteger(body.morphTargetDictionary[m.morph]));
 const a=new T.Group(),b=new T.Group();let aa={mane:'longa',coat:'preto'},bb={mane:'curta',coat:'tordilho'};
 const av=horseVisual(a,new T.Bone(),()=>src,()=>aa),bv=horseVisual(b,new T.Bone(),()=>src,()=>bb);
 await Promise.all([av.request(),bv.request()]);const ma=skin(av.model),mb=skin(bv.model);
 assert.equal(ma.geometry,mb.geometry);assert.notEqual(ma.skeleton,mb.skeleton);assert.notEqual(ma.material,mb.material);assert.deepEqual(ma.morphTargetInfluences,[1,0,0,0,0,0,0,0]);assert.deepEqual(mb.morphTargetInfluences,[0,1,0,0,0,0,0,0]);
 const anchors=['ANCORA_REDEAS_D','ANCORA_REDEAS_E','ANCORA_SELA'];
 for(const m of HORSE_MANES){aa={mane:m.id,coat:'castanho'};av.update(.05,1,{moving:true,walking:true},{moving:true},style);const box=new T.Box3().setFromObject(av.model,true);assert.ok(box.min.y>-.07&&box.min.y<.07);assert.ok(anchors.every(n=>av.model.getObjectByName(n)));assert.equal(ma.morphTargetInfluences.reduce((s,x)=>s+x,0),m.morph?1:0)}
 aa={mane:'natural',coat:'canela'};av.update(.05,1,null,{},style);assert.deepEqual(ma.morphTargetInfluences,[0,0,0,0,0,0,0,0]);assert.deepEqual(mb.morphTargetInfluences,[0,1,0,0,0,0,0,0]);assert.notEqual(ma.material,body.material);assert.equal(ma.material.customProgramCacheKey(),'haras-pintura-v3');const canela=ma.material;aa={coat:'preto'};av.update(.05,1,null,{},style);aa={coat:'canela'};av.update(.05,1,null,{},style);assert.equal(ma.material,canela);av.dispose();bv.dispose();
});
test('valid cosmetic choices persist; old Canela save and cart data unchanged',()=>{
 const s=freshState(false),h=economyState(s).horse;h.cartAttached=true;h.x=4;h.z=5;h.name='Canela';delete h.appearance;assert.deepEqual(economyState(s).horse.appearance,horseAppearance(null));
 for(const mane of HORSE_MANES)for(const coat of HORSE_COATS){selectHorseAppearance(h,{mane:mane.id,coat:coat.id});const restored=JSON.parse(JSON.stringify(s));assert.ok(validSave(restored));assert.deepEqual(economyState(restored).horse.appearance,horseAppearance({mane:mane.id,coat:coat.id}));assert.equal(economyState(restored).horse.x,4);assert.equal(economyState(restored).horse.cartAttached,true)}
 assert.deepEqual(horseAppearance({mane:'invalid',coat:'bogus'}),horseAppearance(null));
});
test('Haras menu chooses existing horse without sale and drafts purchase before confirmation',()=>{
 const s=freshState(false);s.money=7500;let modal,saved=0;const world={horseRiding:false,invalidate(){}};
 const ui=mountRuralEconomy({state:s,world,open:(title,text,buttons)=>modal={title,text,buttons},close(){},result(){},save(){saved++},hud(){},profile(){},album(){}});
 const click=prefix=>{const b=modal.buttons.find(x=>x.name.replace('✓ ','').startsWith(prefix));assert.ok(b&&!b.disabled,prefix);b.run()};
 ui.handle({type:'harasShop'});click('Seu cavalo');click('Formato da crina');click('Longa');click('Voltar às opções');click('Cor e manchas');click('Preto');click('Voltar às opções');assert.deepEqual(economyState(s).horse.appearance,horseAppearance({mane:'longa',coat:'preto'}));assert.equal(s.money,7500);assert.equal(saved,2);
 click('Voltar');economyState(s).horse.owned=false;ui.handle({type:'harasShop'});click('Escolher cavalo');click('Formato da crina');click('Curta');click('Voltar às opções');click('Cor e manchas');click('Tordilho');click('Voltar às opções');assert.deepEqual(economyState(s).horse.appearance,horseAppearance({mane:'longa',coat:'preto'}));assert.equal(s.money,7500);click('Comprar este cavalo');assert.equal(s.money,5000);assert.deepEqual(economyState(s).horse.appearance,horseAppearance({mane:'curta',coat:'tordilho'}));assert.equal(economyState(s).horse.owned,true);
});

test('pony and feather morphs combine with a distinct hairstyle; rider height follows pony',async()=>{
 const src=await source(),root=new T.Group(),head=new T.Bone();let a=horseAppearance({body:'ponei',feet:'peludas',mane:'ondulada',coat:'pampa_preto',hair:'prata'});
 const av=horseVisual(root,head,()=>src,()=>a);await av.request();const m=skin(av.model);assert.equal(m.morphTargetInfluences[m.morphTargetDictionary.Ponei],1);assert.equal(m.morphTargetInfluences[m.morphTargetDictionary.Patas_felpudas],1);assert.equal(m.morphTargetInfluences[m.morphTargetDictionary.Crina_ondulada],1);assert.equal(m.morphTargetInfluences.reduce((s,x)=>s+x,0),3);
 const {createHorseCart,OWNED_HORSE_SCALE,HORSE_SEAT}=await import('./horse-cart.js');const state=freshState(false),h=economyState(state).horse;h.appearance=a;h.cartAttached=false;const art=createHorseCart(new T.Scene(),state);art.update(.04,'farm',true,false,0);assert.equal(art.horse.scale.y,OWNED_HORSE_SCALE*PONY_HEIGHT);assert.ok(Math.abs(art.driverPose.y-(HORSE_SEAT.y*OWNED_HORSE_SCALE*PONY_HEIGHT-HORSE_SEAT.pelvis))<.03);
 h.appearance=horseAppearance(null);art.update(.04,'farm',true,false,0);assert.equal(art.horse.scale.y,OWNED_HORSE_SCALE);assert.ok(HARAS_PRESETS.some(p=>p.body==='ponei'&&p.feet==='peludas'));
});

test('classic saddle is attached to shared horse parent and keeps original seat anchor',async()=>{
 const {horseModel,HORSE_SEAT}=await import('./horse-cart.js');
 const h=horseModel(.7),s=h.horse.getObjectByName('sela-do-cavalo');assert.ok(s);assert.equal(s.parent,h.horse);assert.equal(s.position.y,HORSE_SEAT.y);assert.equal(s.position.z,HORSE_SEAT.z);
 for(const name of ['manta-de-linho','assento-de-couro','pomo-frontal','cantil-traseiro','barrigueira','estribo-1','estribo1'])assert.ok(s.userData.parts.includes(name),name);
 assert.equal(s.children.length,1);assert.ok(s.children[0].geometry.attributes.position.array.every(Number.isFinite));
 assert.equal(horseModel(.92,()=>null,false).horse.getObjectByName('sela-do-cavalo'),undefined);
});
