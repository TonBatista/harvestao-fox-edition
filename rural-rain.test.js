import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createRuralRain,rainAudioProfile,isRainWeather} from './rural-rain.js';

const weather={weather:'rain',season:0,area:'farm',center:{x:0,z:0},viewSpan:8};
test('rain falls and drifts in a single depth-tested world batch; absent in rooms, clear weather and snow',()=>{
 const scene=new T.Scene(),rain=createRuralRain(scene,{coarse:true,random:()=>.55});
 assert.equal(rain.drops.visible,false);
 rain.update(0,weather);
 assert.equal(rain.drops.visible,true);
 const p=rain.drops.geometry.getAttribute('position');
 assert.equal(scene.children.length,1);
 assert.equal(p.count,420);
 assert.equal(rain.drops.material.depthTest,true);
 assert.equal(rain.drops.material.depthWrite,false);
 const x=p.getX(0),y=p.getY(0);
 rain.update(.03,weather);
 assert.ok(p.getX(0)>x&&p.getY(0)<y);
 assert.ok(p.getY(1)>p.getY(0));
 for(const changes of[{indoors:true},{weather:'sun'},{season:3}]){
  rain.update(.03,{...weather,...changes});
  assert.equal(rain.drops.visible,false);
  rain.update(.03,weather);
  assert.equal(rain.drops.visible,true);
 }
 rain.dispose();
 assert.equal(scene.children.length,0);
});
test('region changes reseed drops in bounds and above ground',()=>{
 const rain=createRuralRain(new T.Scene(),{random:()=>.80});
 rain.update(.03,weather);
 rain.update(.03,{...weather,area:'mountain',center:{x:40,z:-20},bounds:[37,45,-24,-17],heightAt:()=>4});
 const p=rain.drops.geometry.getAttribute('position');
 assert.ok(p.getX(0)>=37&&p.getX(0)<=45.25);
 assert.ok(p.getZ(0)>=-24&&p.getZ(0)<=-16.75);
 assert.ok(p.getY(0)>4);
});
test('rain sound is silent for dry weather and snow; warmer and softer indoors',()=>{
 assert.equal(isRainWeather('rain',0),true);
 assert.equal(isRainWeather('rain',3),false);
 assert.equal(rainAudioProfile('sun',0,false).bed,0);
 assert.equal(rainAudioProfile('rain',3,false).bed,0);
 const inside=rainAudioProfile('rain',0,true),outside=rainAudioProfile('rain',0,false);
 assert.ok(inside.bed>0&&inside.bed<outside.bed&&inside.cutoff<outside.cutoff);
 assert.ok(outside.texture>0&&inside.texture===0);
});
