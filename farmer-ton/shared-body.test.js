import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {makeTonGeometry,installTonFarmer} from './avatar.js';
import {DEFAULT_PROFILE} from '../profile-rules.js';

function start(){
 const geometry=makeTonGeometry(),farmer=new T.Group(),body=new T.Group();farmer.add(body);
 const pair=()=>[new T.Group(),new T.Group()];
 const art=installTonFarmer({farmer,body,head:new T.Group(),arms:pair(),legs:pair(),knees:pair(),feet:pair(),appearance:DEFAULT_PROFILE,setAppearance:p=>p},{geometry,material:new T.MeshStandardMaterial()});
 return {art,geometry,farmer,model:farmer.getObjectByName('Malha enviada pelo Ton'),fallback:farmer.getObjectByName('fazendeira-fox-malha-original')};
}
test('approved female overalls use the exact baked male body, UV and weights, with only a head swap',()=>{
 const {art,geometry,model,fallback}=start();
 const source=model.geometry, positions=source.getAttribute('position').array.slice(),normals=source.getAttribute('normal').array.slice(),uv=source.getAttribute('uv'),skin=source.getAttribute('skinWeight');
 assert.ok(model.visible&&!fallback.visible);
 const nativeLower=[];
 for(let n=0;n<source.index.count;n+=3){
  const [a,b,c]=source.index.array.slice(n,n+3);
  if((positions[a*3+1]+positions[b*3+1]+positions[c*3+1])/3<1.103)nativeLower.push(a,b,c);
 }
 for(const [hairstyle,hat] of [['braids','cap'],['bob','none'],['ponytail','beanie']]){
  art.setAppearance({...DEFAULT_PROFILE,sex:'female',hairstyle,hat});
  assert.ok(model.visible&&fallback.visible);
  assert.deepEqual(model.geometry.getAttribute('position').array,positions);
  assert.deepEqual(model.geometry.getAttribute('normal').array,normals);
  assert.equal(model.geometry.getAttribute('uv'),uv);
  assert.equal(model.geometry.getAttribute('skinWeight'),skin);
  assert.deepEqual([...model.geometry.index.array],nativeLower);
  assert.equal(model.skeleton,fallback.skeleton);
  assert.ok(fallback.geometry.boundingBox.min.y>1.02);
  assert.ok(fallback.geometry.getAttribute('position').count<geometry.getAttribute('position').count);
 }
 art.setAppearance(DEFAULT_PROFILE);
 assert.equal(model.geometry,source);
 assert.ok(model.visible&&!fallback.visible);
});
test('unavailable new outfit stays on the imported original overalls rather than a different torso',()=>{
 const {art,model,fallback,geometry}=start();
 art.setAppearance({...DEFAULT_PROFILE,sex:'female',outfit:'rain',hat:'none',hairstyle:'braids',clothesColor:'#445a50',clothesColorCustom:true});
 assert.ok(model.visible&&fallback.visible);
 assert.deepEqual(model.geometry.getAttribute('position').array,geometry.getAttribute('position').array);
 assert.deepEqual(model.geometry.getAttribute('normal').array,geometry.getAttribute('normal').array);
});
