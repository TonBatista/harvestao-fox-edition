import test from 'node:test';
import assert from 'node:assert/strict';
const noop=()=>{};
const context={};
for(const k of ['fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','arc','ellipse','roundRect','fill','stroke','save','restore','translate','rotate','scale','drawImage','fillText','strokeText','bezierCurveTo','quadraticCurveTo','putImageData'])context[k]=noop;
context.createLinearGradient=context.createRadialGradient=()=>({addColorStop:noop});
context.measureText=t=>({width:String(t).length*8});
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
globalThis.document={createElement(){return{width:256,height:256,getContext:()=>context}}};
const {decorateOtherInterior}=await import('./interior-cartoon.js');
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
  const passMeshes=r.fixed.children.filter(o=>o.name.startsWith('interior-'));
  for(const m of passMeshes)assert.ok(m.isInstancedMesh&&m.count<=35);
  r.dispose();
 }
});
test('preserves room geometry and adds no décor objects or floor dressing',()=>{
 const r=work.buildCarpenter(),oldFixed=r.fixed.children.slice(),oldDynamic=r.dynamic.children.slice();
 decorateOtherInterior(r);
 assert.deepEqual(r.fixed.children,oldFixed);
 assert.deepEqual(r.dynamic.children.slice(0,oldDynamic.length),oldDynamic);
 assert.ok(r.dynamic.children.slice(oldDynamic.length).every(o=>o.isLineSegments));
 const c=createInteriorRoom({id:'coop',label:'Galinheiro'}).finishRoom();decorateOtherInterior(c);
 assert.equal(c.fixed.userData.interiorPaintPass,undefined);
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
