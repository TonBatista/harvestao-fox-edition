import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../three.module.js';
import {makeTonWeights,makeTonGeometry,isOriginalFarmerProfile,installTonFarmer} from './avatar.js';
import {DEFAULT_PROFILE} from '../profile-rules.js';
test('the authored mesh keeps its source triangles, UVs and normalized skin',()=>{
 const g=makeTonGeometry();
 assert.equal(g.index.count/3,6175);
 assert.equal(g.attributes.position.count,g.attributes.uv.count);
 assert.equal(g.attributes.position.count,g.attributes.normal.count);
 assert.ok(Math.abs(g.boundingBox.max.y-1.8)<1e-5);
 const w=g.attributes.skinWeight;
 for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);
 for(const v of [g.attributes.position,g.attributes.normal,g.attributes.uv])assert.ok(v.array.every(Number.isFinite));
});
test('wrists, face, boots and torso go on distinct joints without binding thigh to arm',()=>{
 const at=(...p)=>makeTonWeights(...p).bones[0];
 assert.equal(at(.54,.63,.07),19);
 assert.equal(at(-.55,.63,.07),18);
 assert.equal(at(.10,1.35,.24),1);
 assert.equal(at(.17,.06,.22),9);
 assert.equal(at(.22,.46,.11),7);
 assert.equal(at(.19,.79,-.23),0);
 assert.equal(at(.36,.55,.125),11);
});
test('saved avatar options still select the prior rig without losing state',()=>{
 const profile={...DEFAULT_PROFILE,playerName:'Ton',farmName:'Teste'};
 assert.ok(isOriginalFarmerProfile(profile));
 for(const alt of [{hat:'straw'},{sex:'female'},{shirtColor:'#a0b0c0'},{outfit:'winter'}])assert.equal(isOriginalFarmerProfile({...profile,...alt}),false);
 const farmer=new T.Group(),body=new T.Group();farmer.add(body);
 const prior=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());body.add(prior);
 const motion={farmer,body,head:new T.Group(),arms:[new T.Group(),new T.Group()],legs:[new T.Group(),new T.Group()],knees:[new T.Group(),new T.Group()],feet:[new T.Group(),new T.Group()],appearance:profile,setAppearance:p=>p};
 const imported=installTonFarmer(motion,{geometry:makeTonGeometry(),material:new T.MeshStandardMaterial()});
 const group=farmer.getObjectByName('fazendeiro-modelo-fbx-do-ton'),mesh=group.getObjectByName('Malha enviada pelo Ton');
 assert.equal(prior.visible,false);assert.equal(group.visible,true);
 motion.legs[0].rotation.x=.5;imported.syncTonPose();assert.equal(mesh.skeleton.bones[4].rotation.x,.5);
 assert.equal(imported.setAppearance({...profile,hat:'straw'}).hat,'straw');assert.equal(prior.visible,true);assert.equal(group.visible,false);
 imported.setAppearance(profile);assert.equal(group.visible,true);assert.equal(prior.visible,false);
});
