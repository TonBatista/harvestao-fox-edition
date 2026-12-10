import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {makeTonGeometry,installTonFarmer} from './avatar.js';
import {DEFAULT_PROFILE} from '../profile-rules.js';
import {nativeHeadSeams} from './native-head-seams.js';

test('a máscara digital corresponde ao avatar inteiro, sem mudar uma coordenada da malha aprovada',()=>{
 const geometry=makeTonGeometry(),original=geometry.attributes.position.array.slice(),farmer=new T.Group(),body=new T.Group();farmer.add(body);
 const create=profile=>installTonFarmer({farmer,body,head:new T.Group(),arms:[new T.Group(),new T.Group()],legs:[new T.Group(),new T.Group()],knees:[new T.Group(),new T.Group()],feet:[new T.Group(),new T.Group()],appearance:DEFAULT_PROFILE,setAppearance:x=>x},{geometry,material:new T.MeshStandardMaterial()},profile);
 const art=create(DEFAULT_PROFILE),mesh=farmer.getObjectByName('Malha enviada pelo Ton');
 assert.equal(atob(nativeHeadSeams).length,2*geometry.attributes.position.count);
 assert.deepEqual(mesh.geometry.attributes.position.array,original);
 art.setAppearance({...DEFAULT_PROFILE,sex:'female',hat:'none',outfit:'dress',hairstyle:'braids'});
 assert.notDeepEqual(mesh.geometry.attributes.position.array,original);
 const hood=farmer.getObjectByName('cabelo-fox-braids');
 const braids=hood.children.filter(c=>c.name.startsWith('trança-'));
 assert.equal(braids.length,2);
 assert.ok(braids.every(b=>b.children.filter(c=>c.name.startsWith('fita-entrelacada-')).length===3));
 const a=braids.map(b=>b.rotation.x);art.syncTonPose(false,null,{time:.5,motion:1,gait:1.1});
 assert.ok(braids.every((b,i)=>Math.abs(b.rotation.x-a[i])>.014));
 for(const name of ['saia-com-gomos','avental-franzido','camisa-corpo-e-barra','manga-esculpida-sarja-1']){
  const garment=farmer.getObjectByName(name);assert.ok(garment.isSkinnedMesh);assert.equal(garment.skeleton,mesh.skeleton);
  const w=garment.geometry.attributes.skinWeight;
  for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);
 }
 art.setAppearance(DEFAULT_PROFILE);assert.deepEqual(mesh.geometry.attributes.position.array,original);
});
