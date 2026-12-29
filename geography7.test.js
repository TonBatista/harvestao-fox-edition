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
document.createElementNS=()=>({addEventListener:noop,removeEventListener:noop});
context.rect=context.clip=context.setLineDash=noop;
context.getImageData=(x,y,w,h)=>context.createImageData(w,h);
context.createPattern=()=>null;
const {buildLake}=await import('./region-homesteads.js');
const {freshState}=await import('./simulation.js');
const {banks,inBasin}=await import('./morelli.js');
const {shoreZ,brookX,valleyHeight,outsideWalkable}=await import('./v5-layout.js');
const {riverStage,delta}=await import('./outlet7.js');
const {decks,piers,porchHeight}=await import('./lake-bank.js');
const {collisionField,tractorFootprint}=await import('./vehicle-collisions.js');
const {chassis}=await import('./pickup.js');
const {colliderContains}=await import('./scene-collisions.js');
const {survey,unsurvey}=await import('./town-survey.js');
const {prepareSanta7}=await import('./santa7-migration.js');
const {migrateHomesteads,purchaseLot,lakeLots}=await import('./homestead-rules.js');
test('town survey is invertible, positive Jacobian, road ends fixed',()=>{
 for(let x=-37;x<=37;x+=.5)for(let z=-27;z<=94;z+=.5){
  const [u,v]=survey(x,z),[a,b]=unsurvey(u,v),[m,n]=survey(x+.01,z),[k,l]=survey(x,z+.01);
  assert.ok(((m-u)*(l-v)-(n-v)*(k-u))*1e4>.52);
  assert.ok(Math.hypot(a-x,b-z)<.00002);
  if(Math.abs(x)>32||z===-27||z===94||z===32)assert.deepEqual([u,v],[x,z]);
 }
});
test('east inlet uses the same wet and dry footprint for walkers and both chassis',()=>{
 const r=buildLake(freshState(false)),f=collisionField(r.colliders,r.bounds);
 for(const [x,z,wet] of [[30,9,false],[29,-6,true],[24,-6,true],[32,-5,true],[33,10,false]]){
  assert.equal(inBasin(x,z),wet);
  assert.equal(r.colliders.some(c=>colliderContains(c,x,z,.23)),wet);
  for(const body of [tractorFootprint,chassis])for(let i=0;i<8;i++)
   assert.equal(f.allows(body({x,z,angle:i*Math.PI/4})),!wet,[x,z,i].join(' '));
 }
 for(const x of [15,25,40])assert.ok(banks(x)[1]>banks(x)[0]);
 for(const a of decks)assert.equal(porchHeight(a.x,a.z),a.h);
 for(let z=-14;z< -9.35;z+=.1)assert.ok(!r.colliders.some(c=>colliderContains(c,-6,z,.25)));
 assert.equal(piers.length,3);
 for(const p of piers){
  for(let z=p.z-p.d/2;z<p.z+p.d/2-.34;z+=.08)
   assert.ok(!r.colliders.some(c=>colliderContains(c,p.x,z,.25)),[p.x,z].join());
 }
 for(const [x,z] of [[4,-8],[11,-3.3],[18,-3.3],[0,-13.55]]){
  assert.equal(porchHeight(x,z),0);
  assert.ok(r.colliders.some(c=>colliderContains(c,x,z,.23)));
 }
 for(let x=11;x<19;x+=.15)for(const z of [20.5,46.5])for(const angle of [-Math.PI/2,Math.PI/2]){
  for(const body of [tractorFootprint,chassis])assert.ok(f.allows(body({x,z,angle})),[x,z,angle].join(' '));
 }
});
test('receiving reach and spillway descend to the estuary, seam does not rise',()=>{
 assert.equal(brookX(-47),-43);
 assert.equal(riverStage(-47),-1.16);
 for(let z=-47;z<129;z+=.25){
  assert.ok(riverStage(z)>riverStage(z+.25));
  assert.ok(valleyHeight(brookX(z),z,true)<riverStage(z),'bed '+z);
 }
 assert.ok(delta(-45)+.023<riverStage(shoreZ(-45)));
 for(const v of [-12.75,36,81,114.5]){
  for(let x=brookX(v)-3;x<brookX(v)+3;x+=.1)assert.ok(outsideWalkable(x,v,.45,true));
  assert.ok(!outsideWalkable(brookX(v+4),v+4,.25));
 }
});
test('old and new east deeds, crop, house, vehicles and north interior round trip',()=>{
 for(const legacy of [true,false]){
  const s=freshState(false);s.money=10000;assert.ok(purchaseLot(s,'sunrise').changed);
  const a=s.homesteads.lots.sunrise;if(legacy)delete a.southGate;
  a.house=true;a.layout={house:{x:2,z:3,angle:1}};a.plots[5]={crop:'corn',age:4};
  Object.assign(s,{region:'residentHome',residentHome:'caio',residentHomeArea:'valleyTrail',pickup:{area:'village',x:5,z:62,angle:0,bed:['corn']}});
  const raw=JSON.stringify(s),map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  prepareSanta7(s,storage,'fixture');migrateHomesteads(s);
  const copy=JSON.parse(JSON.stringify(s));prepareSanta7(copy,storage,'fixture');migrateHomesteads(copy);
  assert.deepEqual(copy,JSON.parse(JSON.stringify(s)));
  assert.equal(map.get('fixture-before-santa7'),raw);assert.equal(s.residentHomeArea,'lake');
  assert.equal(lakeLots(copy)[1].z,legacy?1:33);
  assert.deepEqual(copy.homesteads.lots.sunrise.plots[5],{crop:'corn',age:4});
  assert.deepEqual(copy.pickup.bed,['corn']);
  const scene=buildLake(copy);
  assert.equal(scene.colliders.some(c=>c.passages&&colliderContains(c,29,-6)),!legacy);
 }
});
test('all village entrances remain in the walkable component after NPC routines',async()=>{
 const {buildVillage}=await import('./region-village.js');
 const {addVillageExpansion}=await import('./village-expansion.js');
 const {addVillageServices}=await import('./village-services.js');
 const {addVillageStreets}=await import('./village-streets.js');
 const {applyRelief,terrainHeight}=await import('./valley-terrain.js');
 const {layoutTown}=await import('./town-placement.js');
 const s=freshState(false),r=buildVillage(s);applyRelief(r);
 addVillageExpansion(r,s);addVillageServices(r);addVillageStreets(r);layoutTown(r);
 const ref=r.portals.map(p=>[p.x,p.z]);
 const [a,b]=survey(0,6.18);s.player.x=a;s.player.z=b;
 for(let i=1;i<121;i++)r.update(.1,i*.1);
 const roof=r.dynamic.children.find(o=>o.geometry?.type==='ConeGeometry'&&o.position.y>3.3&&Math.abs(o.position.x-a)<.1);
 assert.ok(roof&&roof.material.opacity<.55);
 assert.equal(terrainHeight('village',a,b),.45);
 assert.deepEqual(r.portals.map(p=>[p.x,p.z]),ref);
 const width=185,depth=303,q=[[93,67]],seen=new Set();
 for(let n=0;n<q.length;n++){
  const [i,j]=q[n];
  for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){
   const k=u+width*v;if(u<1||u>=width||v<1||v>=depth||seen.has(k))continue;
   seen.add(k);const x=-37+.4*u,z=-27+.4*v;
   if(!r.colliders.some(c=>colliderContains(c,x,z,.23)))q.push([u,v]);
  }
 }
 for(const p of [...r.portals,...r.interactions.filter(p=>['Padaria','Sorveteria'].includes(p.label))]){
  assert.ok(q.some(([u,v])=>Math.hypot(-37+.4*u-p.x,-27+.4*v-p.z)<=p.radius),p.label);
 }
});
test('phase 3 converts trail poses only once and keeps hitched offsets across the new coast',()=>{
 const data={region:'valleyTrail',player:{x:-55,z:-93},santa7:1,townSurvey:1,
  pickup:{x:3,z:64,area:'village',bed:['berry']},
  tractor:{x:60,z:29,area:'valleyTrail',trailer:true,trailerX:57,trailerZ:29,cargo:'hay',fuel:61},
  gathered:{'rural-economy':{horse:{area:'valleyTrail',x:-211,z:24}}}};
 const raw=JSON.stringify(data),store=new Map();store.getItem=k=>store.get(k)??null;store.setItem=store.set;
 prepareSanta7(data,store,'s');
 assert.equal(store.get('s-before-v7-coast'),raw);
 assert.deepEqual([data.region,data.player.x,data.player.z],['lake',3,5]);
 const t=data.tractor;
 assert.deepEqual([t.area,t.x,t.z,t.trailerX,t.trailerZ,t.fuel,t.cargo],['beach',-50,5,-53,5,61,'hay']);
 assert.deepEqual([data.pickup.x,data.pickup.z,data.pickup.bed[0]],[3,64,'berry']);
 assert.equal(data.gathered['rural-economy'].horse.x,-136);
 const restored=JSON.parse(JSON.stringify(data));prepareSanta7(restored,store,'s');assert.deepEqual(restored,data);
});
