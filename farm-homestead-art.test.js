import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group} from './three.module.js';
import {makeSunflowerCottage} from './farm-homestead-art.js';
import {paintPlotMicroScenery} from './field-diorama.js';
import {farmDaylight} from './farm-lookdev.js';
globalThis.document??={createElement(){return {getContext(){return new Proxy({},{get(o,k){return o[k]||(()=>{});}});}};}};
test('hero cottage has a native textured roof, footprint-sized facade and chimney',()=>{
 const house=makeSunflowerCottage(),b=new Box3().setFromObject(house);
 assert.equal(house.name,'sunflower-cottage-sculpt');
 assert.ok(b.min.x>=-2.75&&b.max.x<=2.76);
 assert.ok(b.min.z>=-2.35&&b.max.z<=2.35);
 assert.ok(b.min.y>=0&&b.max.y>4.45&&b.max.y<4.56);
 let clay=0;house.traverse(i=>{if(i.isMesh&&i.material.userData.seasonSurface==='roof')clay++});assert.ok(clay>=200);
});
test('detail does not paint a saved crop, tilled soil, obstruction or active lane',()=>{
 const g=new Group(),plot={x:3,z:8};
 for(const cell of [{...plot,tilled:true},{...plot,crop:'corn'},{...plot,obstacle:'rock'}])assert.equal(paintPlotMicroScenery(g,cell,0,0),0);
 assert.equal(paintPlotMicroScenery(g,plot,0,0,.99),0);
 assert.equal(g.children.length,0);
 let blades=0;for(let z=0;z<30;z++)blades+=paintPlotMicroScenery(g,{x:3,z},0,z);
 assert.ok(blades>30);
 assert.ok(g.children.some(p=>p.geometry.attributes.color&&p.material.vertexColors));
});
test('farm sunlight fades toward dusk and never adds a rim light in rain',()=>{
 const morning=farmDaylight(435,'sun'),dusk=farmDaylight(1280,'sun'),rain=farmDaylight(435,'rain');
 assert.ok(morning.edge>dusk.edge&&morning.shadowReach>dusk.shadowReach);
 assert.equal(rain.edge,0);assert.equal(rain.amber,0);
});
