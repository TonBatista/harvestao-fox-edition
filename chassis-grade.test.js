import test from 'node:test';
import assert from 'node:assert/strict';
import {supportPose} from './chassis-grade.js';
import {Vector3,Euler} from './three.module.js';
globalThis.document={documentElement:{dataset:{survey:'7'}}};
const {valleyHeight:h,districtDatum:level,trailSupports}=await import('./v5-layout.js');
const {porchHeight}=await import('./lake-bank.js');
test('Morelli: road from the stud to the lake has two flush edges',()=>{
 for(let x=-98;x<=-53;x+=.5){
  assert.ok(Math.abs(h(x,-47)-level('lake'))<.001);
  assert.ok(Math.abs(h(x,-42)-level('haras'))<.001);
  for(let i=0;i<50;i++){
   const z=-47+i*.1;assert.ok(Math.abs(h(x,z+.1)-h(x,z))<.032);
  }
 }
});
test('Bridge deck remains independent of the stream below it',()=>{
 for(let i=0;i<=130;i++)assert.ok(Math.abs(h(63.5+i*.1,-41)-4.8)<.001);
 for(let i=0;i<=140;i++)assert.ok(Math.abs(h(44+i*.1,-71)-9)<.05);
 for(const z of [20.5,46.5,48.72])assert.equal(porchHeight(15,z),.053);
 assert.equal(porchHeight(15,39),0);
 assert.equal(trailSupports('valleyTrail',[{x:2,z:-104,r:.6}]),true);
 assert.equal(trailSupports('valleyTrail',[{x:5,z:-104,r:.6}]),false);
});
test('Four tyre contacts preserve the driver frame in both directions',()=>{
 const floor=(x,z)=>3+.19*x-.26*z;
 for(const [f,r,a,b] of [[1.34,-1.28,.68,.68],[.945,-.62,.515,.596]])for(let i=0;i<32;i++){
  const yaw=i*Math.PI/16,pose=supportPose(floor,0,0,yaw,f,r,[a,b]);
  assert.ok(Math.abs(pose.y-3)<1e-6);
  for(const [z,w] of [[f,a],[r,b]])for(const d of [-1,1]){
   const v=new Vector3(w*d,0,z).applyEuler(new Euler(pose.pitch,yaw,pose.roll,'YXZ'));
   assert.ok(Math.abs(floor(v.x,v.z)-pose.y-v.y)<.001);
  }
 }
});

test('Vehicle corridors: grade limits include both deck approaches',()=>{
 for(const [x,z,dx,dz,len,limit] of [
  [-37.8,-47,0,1,24,15],[-77,-47,0,1,5,15],
  [-50,-12.75,1,0,13,16.5],[-56,36,1,0,19,15],[-55,81,1,0,18,15],
  [29,-71,1,0,31,15], [67,-119,1,0,23,15],[84,-41,1,0,12,15]
 ]){
  let prev=h(x,z);
  for(let i=1;i<=len*20;i++){
   const next=h(x+dx*i/20,z+dz*i/20);
   const angle=Math.atan(20*Math.abs(next-prev))*180/Math.PI;
   assert.ok(angle<=limit,`(${x},${z}) + ${i/20}m: ${angle}°`);
   prev=next;
  }
 }
});
test('Haras east verge meets the valley, paddock remains level',async()=>{
 const {terrainHeight}=await import('./valley-terrain.js');
 for(let z=-24;z<=24;z+=.25){
  assert.equal(Math.abs(terrainHeight('haras',19.5,z)),0);
  assert.ok(Math.abs(h(-50,z-18)-level('haras')-terrainHeight('haras',25,z))<.001);
 }
});
test('Southern truss approach meets the junction below 15 degrees',()=>{
 const step=.05,x=11/37;
 for(let i=0;i<320;i++){
  const at=t=>h(41-t*x,-71+t);
  const slope=Math.abs(at(i*step)-at((i+1)*step))/(step*Math.hypot(1,x));
  assert.ok(slope<Math.tan(Math.PI/12));
 }
});
