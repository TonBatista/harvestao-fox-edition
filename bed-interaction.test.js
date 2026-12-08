import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Ray,Vector3} from './three.module.js';
import {pickHouseBed,houseBedPoints,HOUSE_BED_NAME} from './bed-interaction.js';

function fixture(){
 const root=new Group(),bed=new Group();
 bed.name=HOUSE_BED_NAME;bed.position.set(-3.7,0,-2.17);root.add(bed);
 return {root,bed,interactions:houseBedPoints()};
}
const overhead=(x,z)=>new Ray(new Vector3(x,5,z),new Vector3(0,-1,0));
test('bed hit opens the canonical sleep interaction on both sides, with foot interaction preserved',()=>{
 const r=fixture(),[foot,...sides]=r.interactions;
 assert.equal(foot.z,-.08);assert.equal(foot.radius,1.6);
 for(const dx of [-1.13,1.13])for(const dz of [-1.6,0,1.6])assert.equal(pickHouseBed(overhead(-3.7+dx,-2.17+dz),r),foot);
 assert.equal(pickHouseBed(overhead(-2.2,-2.17),r),null);
 assert.equal(sides.length,6);
 for(const x of [-5.09,-2.31])for(const z of [-3.60,-2.17,-.68])assert.ok(sides.some(p=>Math.hypot(p.x-x,p.z-z)<p.radius));
});
test('bed ray uses current furniture position and rotation, not the old footprint',()=>{
 const r=fixture();
 r.bed.position.set(1,0,2);r.bed.rotation.y=Math.PI/2;r.bed.updateMatrix();
 assert.equal(pickHouseBed(overhead(2.6,1),r),r.interactions[0]);
 assert.equal(pickHouseBed(overhead(1,3.3),r),null);
 assert.equal(pickHouseBed(overhead(-3.7,-2.17),r),null);
 r.bed.visible=false;
 assert.equal(pickHouseBed(overhead(2.6,1),r),null);
});

test('the actual house bed carries all seven interaction points when furnishings move',async()=>{
 const noop=()=>{},gradient={addColorStop:noop},oldDocument=globalThis.document;
 const context=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:text=>({width:String(text).length*8}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{
  get(target,key){return Reflect.get(target,key)??noop}
 });
 globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>context})};
 try{
  const {buildHouse}=await import('./region-interiors.js');
  const {prepareInteriorFurniture}=await import('./interior-furniture.js');
  const house=buildHouse();
  prepareInteriorFurniture(house,{});
  const bed=house.furniture.items.find(i=>i.node.name===HOUSE_BED_NAME);
  assert.ok(bed);assert.equal(bed.points.filter(l=>l.point.data?.houseBed).length,7);
  const right=house.interactions.find(p=>p.data?.houseBed&&!p.data?.primary&&Math.abs(p.z+2.17)<1e-8&&p.x>-3.7);
  const initial={x:right.x,z:right.z};
  house.furniture.move(bed,0,1,Math.PI/2);
  assert.ok(Math.abs(right.x)<1e-8&&Math.abs(right.z-(1-1.39))<1e-8);
  assert.notDeepEqual({x:right.x,z:right.z},initial);
  assert.equal(pickHouseBed(overhead(1.4,1.8),house)?.type,'sleep');
  assert.equal(pickHouseBed(overhead(-3.7,-2.17),house),null);
 }finally{globalThis.document=oldDocument}
});
