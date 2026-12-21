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
const {buildVillage}=await import('./region-village.js');
const {addVillageExpansion}=await import('./village-expansion.js');
const {addVillageStreets,pavement}=await import('./village-streets.js');
const {applyRelief}=await import('./valley-terrain.js');
const {colliderContains}=await import('./scene-collisions.js');
const {paths,closest,bridges,brookX,locate,trailSupports,valleyHeight}=await import('./v5-layout.js');
const {crossings}=await import('./canyon.js');
const {decks,switchbacks}=await import('./serra-course.js');
const {tractorFootprint,collisionField}=await import('./vehicle-collisions.js');
const {chassis}=await import('./pickup.js');
const {buildCrossroads}=await import('./santa-cruz.js');
const T=await import('./three.module.js');

test('a malha termina em outro eixo ou na divisa de um destino',()=>{
 for(const p of paths)for(const [x,z] of [p[0],p.at(-1)]){
  if(locate(x,z)!=='valleyTrail')continue;
  const gap=Math.min(...paths.filter(q=>p!==q).map(q=>closest(q,x,z)[0]));
  assert.ok(gap<.1,`${x}, ${z} sem ligação, distância ${gap}`);
 }
});
test('vias da vila, capela e ponte do portão livres',()=>{
 const state=freshState(),v=buildVillage(state);
 applyRelief(v);addVillageExpansion(v,state);addVillageStreets(v);
 const free=(x,z)=>!v.colliders.some(c=>colliderContains(c,x,z));
 const entry=v.portals.find(o=>o.to==='chapel');
 assert.ok(free(entry.x,entry.z));assert.equal(v.gardenBeds.length,4);
 for(const x of [-12,12])for(let z=-27;z<-13;z+=.2)assert.ok(free(x,z)&&pavement(x,z)?.kind==='road',x+','+z);
 const field=collisionField(v.colliders,[-41,41,-31,98]);
 for(const z of [16.18,-12.78])for(let x=-37;x<-13;x+=.15){
  assert.ok(free(x,z)&&pavement(x,z)?.kind==='road',x+','+z);
  for(const fn of [tractorFootprint,chassis])for(const angle of [-Math.PI/2,Math.PI/2])assert.ok(field.allows(fn({x,z,angle})),x+','+z);
 }
});
test('pontes do vale e guarda-corpo real do pico',()=>{
 const v=buildCrossroads(freshState(),g=>new T.Group());
 const free=(x,z)=>!v.colliders.some(c=>colliderContains(c,x,z));
 for(const [x,z] of switchbacks)assert.ok(free(x,z),x+','+z);
 for(let i=0;i<=100;i++){
  const x=129.35+3.3*i/100,z=-108.48+2.96*i/100;
  assert.ok(!free(x,-108.48)&&!free(x,-105.52)&&!free(132.65,z));
 }
 assert.ok(free(129.35,-107)&&free(131,-107));
 const nearby=(x,z)=>collisionField(v.colliders.filter(c=>Math.abs(c.x-x)<14&&Math.abs(c.z-z)<14),v.bounds);
 for(const [x,z,ns] of [[70,-41,false],...crossings,...bridges.map(z=>[brookX(z),z,false]),...decks.map(([x,z])=>[x,z,false])]){
  let grade=0;const field=nearby(x,z);
  for(const direction of [-1,1])for(const fn of [tractorFootprint,chassis]){
   let last;
   for(let i=-80;i<=80;i++){
    const u=x+(ns?0:i*.1),w=z===-68?z-Math.max(0,67-u)*.5-Math.max(0,u-75)*.25:z+(ns?i*.1:0),h=valleyHeight(u,w);
    if(last!=null)grade=Math.max(grade,Math.abs(last-h)*10);
    last=h;
    const points=fn({x:u,z:w,angle:Math.atan2(ns?0:direction,ns?direction:0)});
    assert.ok(trailSupports('valleyTrail',points)&&field.allows(points),u+','+w);
   }
  }
  assert.ok(grade<.55);
  console.log('ponte',x,z,'inclinação máxima em 8m',grade.toFixed(3));
 }
});

test('sombra contínua na troca de distrito, atenuada na chuva e ausente à noite e dentro de casa',async()=>{
 const {createSeasonalScenery}=await import('./seasonal-scenery.js');
 const scenery=createSeasonalScenery(),mesh=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial());
 mesh.material.userData.seasonSurface='ground';scenery.bind(mesh);
 const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}};
 mesh.material.onBeforeCompile(shader);
 const {cloudDrift,cloudField,atlasOrigin}=shader.uniforms;
 assert.equal(cloudField.value.image.width,128);
 scenery.clouds(42,0,'sun');
 const daylight=cloudDrift.value.clone();
 scenery.setOrigin(-85,51);scenery.clouds(42,0,'sun');
 assert.equal(26+atlasOrigin.value.x,-59);assert.deepEqual(cloudDrift.value,daylight);
 scenery.clouds(43,0,'rain');assert.ok(cloudDrift.value.z<daylight.z&&cloudDrift.value.z>0);
 assert.ok(Math.abs(cloudDrift.value.x-daylight.x-.126)<1e-6);
 scenery.clouds(43,1,'sun');assert.equal(cloudDrift.value.z,0);
 scenery.setIndoors(true);scenery.clouds(45,0,'sun');assert.equal(cloudDrift.value.z,0);
 scenery.dispose();
});

test('jardineira no fluxo de Personagens mantém perfil e opções anteriores',async()=>{
 const {applyDraft,snapshotDraft,currentEditorLook}=await import('./revisao/interface.js');
 const {TEST_PLAYER}=await import('./personagens/interaction-pilot.mjs');
 const {normalizeLook,encodeLook}=await import('./personagens/character-look.mjs');
 const store=new Map(),storage={getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)};
 for(const face of ['F','M'])for(const shape of ['Classic','Esbelto','Robusto','Forte']){
  const profile={outfit:'summer',modularAvatar:encodeLook({face,shape,outfit:'safari',hat:'Safari'})};
  const seed=snapshotDraft(storage,profile);
  const next=normalizeLook({...currentEditorLook(profile),outfit:'overalls'});
  storage.setItem(TEST_PLAYER,JSON.stringify(encodeLook(next)));
  assert.ok(applyDraft(storage,profile,seed));
  assert.equal(profile.outfit,'summer');assert.equal(next.outfit,'overalls');
  assert.deepEqual(currentEditorLook(JSON.parse(JSON.stringify(profile))),next);
 }
});

test('afluente da fazenda, curva pavimentada e ponte norte',async()=>{
 const {forkX,wetBank}=await import('./v5-layout.js');
 assert.ok(Math.abs(forkX(-34)-brookX(-34))<1e-6);
 let last=Infinity;
 for(let i=0;i<=700;i++){
  const z=-34+i/10,x=forkX(z),surface=valleyHeight(x,z,false,true)-.079;
  assert.ok(surface<=last+1e-5,'subida em '+z);last=surface;
  for(const dx of [-1,0,1])assert.ok(valleyHeight(x+dx,z,true)<surface-.25);
  if(bridges.every(b=>Math.abs(b-z)>2.3))assert.ok(wetBank(x,z));
 }
 const route=[...paths[18],[-26,16.18]];
 for(const line of [route,paths[0],paths.at(-2)])for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i];
  for(let j=0;j<=50;j++)for(const dir of [0,Math.PI])for(const fn of [chassis,tractorFootprint]){
   const x=a+(c-a)*j/50,z=b+(d-b)*j/50,angle=Math.atan2(c-a,d-b)+dir;
   assert.ok(trailSupports('valleyTrail',fn({x,z,angle})),x+','+z);
  }
 }
});

test('treliça da Lua encontra a serra sem degrau e com espaço de manobra',async()=>{
 const {buildMountain}=await import('./region-nature.js');
 const {terrainHeight}=await import('./valley-terrain.js');
 const m=buildMountain(freshState());
 const field=collisionField(m.colliders,[-20,20,-19,19]);
 for(let z=-103;z<=-71;z+=.25){
  const gap=Math.abs(valleyHeight(60,z)-8.5-terrainHeight('mountain',-17,z+87));
  assert.ok(gap<.001,'desnível na emenda '+gap);
 }
 for(let x=-17;x<=-12;x+=.25)for(let z=11;z<=16;z+=.25)
  for(let i=0;i<8;i++)assert.ok(field.allows(chassis({x,z,angle:i*Math.PI/4})),[x,z,i].join('/'));
});

test('vão da entrada da vila sem triângulos de rua, sarjeta ou passeio',()=>{
 const v=buildVillage(freshState());addVillageStreets(v);
 for(const name of ['walk','road','gutter']){
  const g=v.fixed.getObjectByName('village-'+name).geometry;
  const a=g.attributes.position;
  let west=false,east=false;
  for(let i=0;i<g.index.count;i+=3){
   const ids=[0,1,2].map(t=>g.index.getX(i+t)),xs=ids.map(j=>a.getX(j)),zs=ids.map(j=>a.getZ(j));
   if(Math.max(...zs)<=10.2||Math.min(...zs)>=22.1)continue;
   assert.ok(Math.max(...xs)<=-35||Math.min(...xs)>=-31,name);
   west||=Math.max(...xs)===-35;east||=Math.min(...xs)===-31;
  }
  assert.ok(west&&east);
 }
});

test('morango na mão, mochila e caçamba permanece único após salvar',async()=>{
 const {retrieveNext,stash,validSave}=await import('./simulation.js');
 const {truck,cargoOptions,restorePickup}=await import('./pickup.js');
 let s=freshState();s.inventory=['strawberry'];
 Object.assign(truck(s),{x:-15.4,z:12.1,area:'mountain',angle:Math.PI/2,bed:['wood']});
 assert.ok(retrieveNext(s).changed);assert.ok(stash(s).changed);assert.deepEqual(s.inventory,['strawberry']);
 assert.ok(retrieveNext(s).changed);
 let choices;const show=(_,text,options)=>choices=options;
 cargoOptions(s,'mountain',show,()=>{});
 const add=choices.find(b=>b.name==='Guardar Morango');add.run();add.run();
 s=JSON.parse(JSON.stringify(s));assert.ok(validSave(s));assert.equal(restorePickup(s),false);
 assert.deepEqual(s.pickup.bed,['wood','strawberry']);assert.ok(!s.held);assert.deepEqual(s.inventory,[]);
 cargoOptions(s,'mountain',show,()=>{});
 choices.find(b=>b.name==='Retirar Morango').run();assert.deepEqual(s.pickup.bed,['wood']);assert.deepEqual(s.inventory,['strawberry']);
});
