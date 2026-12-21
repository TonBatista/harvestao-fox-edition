import test from 'node:test';
import assert from 'node:assert/strict';

// Only canvas painting is stubbed: geometry, materials, transforms, colliders,
// animation callbacks and path finding all run against the real Three module.
const noop=()=>{};
const context={};
for(const method of ['fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','arc','ellipse','roundRect','fill','stroke','save','restore','translate','rotate','scale','drawImage','fillText','strokeText','bezierCurveTo','quadraticCurveTo'])context[method]=noop;
context.createLinearGradient=context.createRadialGradient=()=>({addColorStop:noop});
context.measureText=text=>({width:String(text).length*8});
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
context.putImageData=noop;
globalThis.document={createElement(name){assert.equal(name,'canvas');return {width:256,height:256,getContext(){return context}}}};
context.rect=context.clip=context.setLineDash=noop;
context.getImageData=(x,y,w,h)=>context.createImageData(w,h);
context.createPattern=()=>null;
const {freshState}=await import('./simulation.js');
const {buildLake,buildHomestead}=await import('./region-homesteads.js');
const {buildMountain}=await import('./region-nature.js');
const {buildResidentHome}=await import('./rural-village.js');
const {applyRelief}=await import('./valley-terrain.js');
const {colliderContains}=await import('./scene-collisions.js');
const {lakeLots,purchaseLot,migrateHomesteads}=await import('./homestead-rules.js');
const {course,landing}=await import('./serra.js');
const {bathPose}=await import('./banho.js');
function flood(r,x,z){
 const seen=new Set(),q=[[x,z]],step=.4;
 const clear=(a,b)=>!r.colliders.some(c=>colliderContains(c,a,b,.28));
 for(let i=0;i<q.length;i++){
  const [a,b]=q[i];
  for(const [u,v] of [[a+step,b],[a-step,b],[a,b+step],[a,b-step]]){
   const key=Math.round((u-x)/step)+','+Math.round((v-z)/step);
   const [l,h,t,f]=r.bounds;
   if(u<l+.35||u>h-.35||v<t+.35||v>f-.35||seen.has(key)||!clear(u,v))continue;
   seen.add(key);q.push([u,v]);
  }
 }
 return (x,z)=>{assert.ok(clear(x,z),'obstáculo '+[x,z]);assert.ok(q.some(([a,b])=>Math.hypot(a-x,b-z)<.52),'sem caminho '+[x,z])};
}
test('Margem, varanda, píer, três portões e retorno da casa antiga',()=>{
 const s=freshState(false),r=buildLake(s);
 console.log('árvores',r.treePositions.length);
 const reach=flood(r,...r.spawn),home=r.portals.find(p=>p.data?.homeId==='familia');
 assert.ok(home);reach(home.x,home.z);reach(...home.data.returnSpawn);reach(-6,-9.6);
 for(const l of lakeLots(s))reach(l.x,l.z+11.5);
 assert.equal(lakeLots(s).filter(l=>Math.hypot(l.x,l.z)<36).length,1);
 const room=buildResidentHome({...s,residentHome:'familia',residentHomeArea:'valleyTrail',residentHomeDoor:[-54,-85.3]});
 assert.deepEqual(room.portals.find(p=>p.to==='lake').spawn,home.data.returnSpawn);
});
test('Escrituras antigas preservam posição, lavoura e personalização, compras novas voltam ao sul',()=>{
 const s=freshState(false);s.money=10000;
 for(const id of ['sunrise','pine'])assert.ok(purchaseLot(s,id).changed);
 assert.equal(s.money,5800);
 const a=s.homesteads.lots.sunrise;delete a.southGate;a.house=true;a.layout={};a.layout.house={x:2,z:3,angle:1};a.plots[5]={crop:'corn',age:4};
 const state=JSON.parse(JSON.stringify(s));migrateHomesteads(state);migrateHomesteads(state);
 const lots=lakeLots(state);assert.equal(lots[1].z,1);assert.equal(lots[2].z,33);
 assert.deepEqual(state.homesteads.lots.sunrise.layout,a.layout);assert.deepEqual(state.homesteads.lots.sunrise.plots,a.plots);
 assert.deepEqual(buildHomestead(state).portals.find(p=>p.to==='lake').spawn,[-34,48.8]);
});
test('Da ponte à margem seca da cachoeira e à mina',()=>{
 const r=buildMountain(freshState(false));applyRelief(r);r.update(.02,1);
 const reach=flood(r,...r.spawn);reach(landing.x,landing.z);reach(-6,3.5);reach(.1,-8.2);
 for(let i=1;i<course.length;i++)assert.ok(course[i][1]<course[i-1][1]);
});
test('Cinco segundos inteiros com olhos fechados e retorno automático',()=>{
 assert.equal(bathPose(.899).eyes,0);assert.equal(bathPose(.9).eyes,1);assert.equal(bathPose(5.899).eyes,1);
 assert.equal(bathPose(5.9).eyes,0);assert.ok(bathPose(6.8).done);
});
