import test from 'node:test';
import assert from 'node:assert/strict';
import {paving} from './plan7-paving.js';
import {districtPaving} from './district-paving.js';
import {surfaces} from './block7-data.js';
import {joins,eastJunction} from './street-joins-629.js';
import {cityStreets,districtStreets,westernStreets,surfaceHeight,walkSurfaceLift,curbFaces} from './street-surface.js';
const area=(a,i)=>Math.abs((a[i+4]-a[i])*(a[i+9]-a[i+1])-(a[i+8]-a[i])*(a[i+5]-a[i+1]))/2;
const sum=a=>{let A=0;for(let i=0;i<a.length;i+=12)A+=area(a,i);return A};
function contains(a,x,z){
 for(let i=0;i<a.length;i+=12){
  const [u,v,,,b,c,,,d,e]=a.slice(i,i+10),det=(b-u)*(e-v)-(d-u)*(c-v);if(Math.abs(det)<1e-10)continue;
  const s=((x-u)*(e-v)-(d-u)*(z-v))/det,t=((b-u)*(z-v)-(x-u)*(c-v))/det;
  if(s>-.00001&&t>-.00001&&s+t<1.00001)return true;
 }
 return false;
}
test('street junctions reclaim only public pavement, never yards or gardens',()=>{
 assert.strictEqual(westernStreets.yard,surfaces.yard);assert.strictEqual(westernStreets.garden,surfaces.garden);
 assert.strictEqual(districtStreets.yard,districtPaving.yard);assert.strictEqual(districtStreets.garden,districtPaving.garden);
 for(const [old,current] of [[surfaces,westernStreets],[districtPaving,districtStreets]]){
  assert.ok(sum(current.road)>sum(old.road));
  for(const kind of ['road','curb','walk','ochre'])assert.equal(current[kind].length%12,0);
 }
 assert.equal(cityStreets.grass.length,paving.grass.length*2);
});
test('shared coast mouth has continuous roadway, no sidewalk crossing its centre',()=>{
 const line=[[79.53,6.8],[82,6.8],[86,5],[90,5.62]];
 let count=0;
 for(let i=1;i<line.length;i++)for(let k=0;k<=100;k++){
  const t=k/100,x=line[i-1][0]+(line[i][0]-line[i-1][0])*t,z=line[i-1][1]+(line[i][1]-line[i-1][1])*t;
  assert.ok(contains(eastJunction.road,x,z),`road gap ${x},${z}`);
  assert.ok(!contains(eastJunction.ochre,x,z)&&!contains(eastJunction.curb,x,z));
  assert.ok(!contains(cityStreets.walk,x,z)&&!contains(districtStreets.walk,x,z));
  assert.equal(walkSurfaceLift(x<82?'village':'valleyTrail',x,z),0);count++;
 }
 assert.equal(count,303);
});
test('walk and curb have modest relief, car lane and private yard stay at prior height',()=>{
 assert.equal(surfaceHeight('city','road',15.45,4),.029);
 assert.equal(surfaceHeight('city','walk',17.4,4),.105);
 assert.equal(surfaceHeight('district','yard',103,-1),.024);
 assert.equal(surfaceHeight('district','garden',103,-1),.012);
 assert.equal(walkSurfaceLift('village',15.45,4),0);
 assert.ok(walkSurfaceLift('village',17.25,4)>0&&walkSurfaceLift('village',17.25,4)<.076);
 assert.ok(walkSurfaceLift('village',18.0,4)>.04&&walkSurfaceLift('village',18.0,4)<.10);
 const e=curbFaces('junction','ochre',eastJunction.ochre,(x,z)=>surfaceHeight('junction','ochre',x,z));
 assert.ok(e.length&&e.every(Number.isFinite));
});

test('eight additional city exits have a single stone seam across the map boundary',()=>{
 for(const [x,z,dx,dz] of [[82,28.5,1,0],[82,59,1,0],[55,70,0,1],[55,-13,0,-1],[37,83,1,0],[0,94,0,1],[15.45,-27,0,-1],[-17,-27,0,-1]]){
  for(let d=-1;d<=3;d+=.2){
   const X=x+dx*d,Z=z+dz*d;
   assert.ok(contains(eastJunction.road,X,Z),[X,Z].join(','));
   assert.ok(!contains(cityStreets.road,X,Z),'no second road mesh at the seam');
   assert.ok(!contains(cityStreets.walk,X,Z),'no pavement in the car lane');
  }
 }
 assert.ok(cityStreets.corner.length>0&&westernStreets.corner.length>0);
 for(const [zone,data] of [['city',cityStreets],['west',westernStreets],['district',districtStreets]])assert.equal(data.corner.length%12,0);
});
