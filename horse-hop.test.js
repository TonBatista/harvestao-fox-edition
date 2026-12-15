import test from 'node:test';
import assert from 'node:assert/strict';
import {horseHopPose,horseHopClearsStump,planHorseHop} from './horse-hop.js';
import {horseFootprint} from './horse-movement.js';
import {collisionField} from './vehicle-collisions.js';
const scale=.70,heading={x:0,z:1},origin={x:0,z:0,angle:0};
const stump={stumpId:'T-3',kind:'low-stump',x:0,z:1.5,r:.246,height:.45,jumpable:true};
const bounds=[-4,4,-4,4],footprint=p=>horseFootprint(p,scale);
const create=(solids=[stump],speed=5.8,b=bounds,d=heading)=>planHorseHop(origin,d,solids,{footprint,scale,speed,
 available(points,before,ignore){return collisionField(solids.filter(s=>s!==ignore),b).allows(points,before)}});
test('mounted horse takes off, clears a movable stump and lands beyond it with four feet clear',()=>{
 const plan=create();assert.ok(plan);
 const start=horseHopPose(plan,0),crest=horseHopPose(plan,.5),landing=horseHopPose(plan,1);
 assert.equal(start.height,0);assert.ok(crest.height>stump.height+.5);assert.equal(landing.height,0);
 assert.ok(landing.z>stump.z+.70);
 assert.ok(collisionField([stump],bounds).allows(footprint(landing),[]));
 assert.ok(plan.duration<.8);
 for(let i=0;i<=160;i++)assert.ok(horseHopClearsStump(plan,horseHopPose(plan,i/160),scale));
});
test('cannot choose a jump over trees, tall obstacles, or at low speed / steering away',()=>{
 const tree={x:0,z:1.5,r:.246,height:1.5,jumpable:true};
 assert.equal(create([tree]),null);assert.equal(create([{...stump,height:.80}]),null);
 assert.equal(create([stump],.6),null);assert.equal(create([stump],5.8,bounds,{x:1,z:0}),null);
});
test('horse refuses unsafe landing or a second solid in its path, accepts adjacent stumps',()=>{
 assert.equal(create([stump,{x:0,z:2.7,r:.25,height:1.3}]),null);
 assert.equal(create([stump],5.8,[-4,4,-4,2.5]),null);
 assert.ok(create([stump,{...stump,stumpId:'T-4',x:1.1}]));
});
