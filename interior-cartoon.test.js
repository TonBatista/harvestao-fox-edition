import test from 'node:test';
import assert from 'node:assert/strict';
const noop=()=>{};
const context={};
for(const k of ['fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','arc','ellipse','roundRect','fill','stroke','save','restore','translate','rotate','scale','drawImage','fillText','strokeText','bezierCurveTo','quadraticCurveTo','putImageData'])context[k]=noop;
context.createLinearGradient=context.createRadialGradient=()=>({addColorStop:noop});
context.measureText=t=>({width:String(t).length*8});
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
globalThis.document={createElement(){return{width:256,height:256,getContext:()=>context}}};
const {decorateOtherInterior,interiorArtLighting,evaluateInteriorLight}=await import('./interior-cartoon.js');
const {createInteriorRoom}=await import('./rural-room.js');
const homes=await import('./interiors-homes.js');
const work=await import('./interiors-workshops.js');
const civic=await import('./interiors-civic.js');
const freeze=r=>JSON.stringify([r.bounds,r.spawn,r.portals,r.interactions,r.colliders]);
function wooden(r){const a=[];r.fixed.traverse(o=>{if(o.isMesh&&o.material?.userData?.seasonSurface==='wood')a.push(o)});return a}
test('advances each room decoration without touching reachable mechanics or original materials',()=>{
 for(const build of [homes.buildInn,homes.buildRosaHouse,homes.buildFisherHouse,work.buildSmithy,work.buildCarpenter,work.buildMine,civic.buildClinic,civic.buildLibrary,civic.buildChapel]){
  const r=build(),snapshot=freeze(r),pieces=wooden(r),prior=pieces.map(o=>({mesh:o,map:o.material.map,color:o.material.color.clone(),source:o.material,uv:o.geometry.getAttribute('uv')?.array.slice()}));const before=r.fixed.children.length;
  assert.equal(decorateOtherInterior(r),r);assert.equal(freeze(r),snapshot);assert.equal(decorateOtherInterior(r),r);assert.equal(freeze(r),snapshot);
  const info=r.fixed.userData.interiorPaintPass;
  assert.ok(info.paintedTimber>10,JSON.stringify([r.id,info]));
  assert.ok(r.fixed.children.length-before<=3);
  for(const {mesh,map,color,source,uv} of prior){assert.equal(source.map,map);assert.equal(mesh.material.map,map);assert.ok(mesh.material.color.equals(color));assert.deepEqual(mesh.geometry.getAttribute('uv')?.array,uv);assert.notEqual(source.userData.interiorPaintedTimber,true);}
  assert.ok(pieces.some(p=>p.material.userData.interiorPaintedTimber),r.id);
  assert.ok((interiorArtLighting(r.id)?.exposure??0)>0,r.id);
  const passMeshes=r.fixed.children.filter(o=>o.name.startsWith('interior-'));
  for(const m of passMeshes)assert.ok(m.isInstancedMesh&&m.count<=35);
  r.dispose();
 }
});
test('adds floor chips only to suitable spaces and never repaints the approved coop',()=>{
 const w=createInteriorRoom({id:'workshop',label:'Oficina'}).finishRoom(),h=createInteriorRoom({id:'house',label:'Casa'}).finishRoom(),c=createInteriorRoom({id:'coop',label:'Galinheiro'}).finishRoom(),m=work.buildCarpenter();
 const previous=freeze(c);decorateOtherInterior(c);assert.equal(freeze(c),previous);assert.equal(c.fixed.userData.interiorPaintPass,undefined);assert.equal(interiorArtLighting('coop').exposure,1);
 decorateOtherInterior(h);decorateOtherInterior(w);decorateOtherInterior(m);
 assert.equal(h.fixed.userData.interiorPaintPass.floorAccents,0);assert.ok(m.fixed.userData.interiorPaintPass.floorAccents>5);
 assert.notDeepEqual(interiorArtLighting('house'),interiorArtLighting('carpenter'));
 assert.equal(interiorArtLighting('farm'),null);
});

test('same exposure inside and outside, softer sun in enclosed rooms and after dark',()=>{
 for(const id of ['house','barn','fisherHouse','mechanic','mine','coop','library','lighthouseUpper']){
  const noon=evaluateInteriorLight(id,0),evening=evaluateInteriorLight(id,1),rain=evaluateInteriorLight(id,0,true);
  assert.equal(noon.exposure,1.12);
  assert.ok(evening.sun<noon.sun&&rain.sun<noon.sun);
  assert.ok(evening.fill>=1 && noon.fill<1.5);
 }
 assert.ok(evaluateInteriorLight('mine',.5).sun<evaluateInteriorLight('coop',.5).sun);
});
test('brush mask is linear and preserves original maps and lighting shader hooks',()=>{
 const r=homes.buildInn();decorateOtherInterior(r);const obj=wooden(r).find(x=>x.material.userData.interiorPaintedTimber);
 assert.ok(obj.geometry.hasAttribute('harvestPaintUv'));
 const fake={uniforms:{},vertexShader:`#include <uv_pars_vertex>
#include <uv_vertex>`,fragmentShader:`#include <map_pars_fragment>
#include <map_fragment>`};
 obj.material.onBeforeCompile(fake);
 assert.equal(fake.uniforms.harvestBrush.value.colorSpace,'');
 assert.match(fake.vertexShader,/attribute vec2 harvestPaintUv/);
 assert.match(fake.fragmentShader,/diffuseColor.rgb \*= 1.0 \+ harvestMark/);
});
