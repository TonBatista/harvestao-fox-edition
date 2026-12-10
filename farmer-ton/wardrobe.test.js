import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {DEFAULT_PROFILE,HAIR_STYLES,AVATAR_ACCESSORIES,farmerAvatarModel,applyProfile,migrateProfile} from '../profile-rules.js';
import {makeTonGeometry,installTonFarmer} from './avatar.js';

test('female and legacy outfits are restored on new figure; classic stays selectable',()=>{
 const state={money:599,inventory:['turnip'],profile:{...DEFAULT_PROFILE,sex:'female',outfit:'dress',hat:'straw',shirtColor:'#a67564'}};
 const initial=migrateProfile(state);
 assert.equal(farmerAvatarModel(initial),'approved');
 assert.equal(initial.outfit,'dress');
 assert.equal(applyProfile(state,{...initial,hairstyle:'bob',avatarAccessory:'barrette'}).changed,true);
 const copy=JSON.parse(JSON.stringify(state));
 const saved=migrateProfile(copy);
 assert.equal(saved.hairstyle,'bob');assert.equal(saved.avatarAccessory,'barrette');assert.equal(saved.shirtColor,'#a67564');
 assert.equal(copy.money,599);
 assert.equal(applyProfile(copy,{...saved,avatarModel:'classic'}).changed,true);
 assert.equal(farmerAvatarModel(copy.profile),'classic');assert.equal(copy.profile.hairstyle,'bob');
 const snapshot=JSON.stringify(copy);
 assert.equal(applyProfile(copy,{...copy.profile,hairstyle:'INVALID'}).changed,false);
 assert.equal(JSON.stringify(copy),snapshot);
 assert.equal(applyProfile(copy,{...copy.profile,avatarAccessory:'INVALID'}).changed,false);
 assert.equal(JSON.stringify(copy),snapshot);
});

test('all outfits are distinct fitted meshes, and default sculpt can be restored exactly',()=>{
 const farmer=new T.Group(),body=new T.Group();farmer.add(body);
 const art=installTonFarmer({farmer,body,head:new T.Group(),arms:[new T.Group(),new T.Group()],legs:[new T.Group(),new T.Group()],knees:[new T.Group(),new T.Group()],feet:[new T.Group(),new T.Group()],appearance:DEFAULT_PROFILE,setAppearance:p=>p},{geometry:makeTonGeometry(),material:new T.MeshStandardMaterial()});
 const model=farmer.getObjectByName('Malha enviada pelo Ton'),org=model.geometry.attributes.position.array.slice(),vis=(name,val)=>assert.equal(farmer.getObjectByName(name)?.visible,val,name);
 for(const choice of ['overalls','workshirt','winter','dress']){
  art.setAppearance({...DEFAULT_PROFILE,sex:'female',outfit:choice,hat:'none',hairstyle:'bob',avatarAccessory:'barrette'});
  vis('camisa-camponesa-com-pregas',choice==='workshirt');vis('casaco-de-inverno-forrado',choice==='winter');vis('vestido-de-campo-com-avental',choice==='dress');
  vis('fazendeira-cabelo-bob',true);vis('fazendeira-fox-malha-original',true);vis('Malha enviada pelo Ton',false);vis('acessorio-fivela-de-cabelo',true);
 }
 const geoNames=['camisa-corpo-e-barra','casaco-quadril-e-capuz','vestido-fitted-bodice','saia-com-gomos','avental-franzido'];
 const verts=geoNames.map(n=>{const mesh=farmer.getObjectByName(n);assert.ok(mesh.isSkinnedMesh&&mesh.skeleton===model.skeleton);
  const w=mesh.geometry.attributes.skinWeight;for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);return mesh.geometry.attributes.position.array;
 });
 assert.equal(new Set(verts).size,5);
 for(const [style] of HAIR_STYLES.filter(([id])=>id!=='default')){
  art.setAppearance({...DEFAULT_PROFILE,hat:'none',hairstyle:style});vis('cabelo-fox-'+style,true);
 }
 for(const [accessory] of AVATAR_ACCESSORIES.filter(([id])=>!['none','barrette'].includes(id))){
  art.setAppearance({...DEFAULT_PROFILE,hat:'none',avatarAccessory:accessory});vis('acessorio-'+accessory,true);
 }
 for(const [hat,names] of [['straw','chapeu-de-palha-trancado'],['beanie','touca-canelada-com-pompom'],['cap','bone-verde-moldado']]){
  art.setAppearance({...DEFAULT_PROFILE,hat,hairstyle:'short'});vis(names,true);
 }
 art.setAppearance({...DEFAULT_PROFILE});assert.deepEqual(model.geometry.attributes.position.array,org);
});
