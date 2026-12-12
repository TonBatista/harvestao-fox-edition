import test from 'node:test';
import assert from 'node:assert/strict';
import {collisionField,contact} from './vehicle-collisions.js';
import {horseDrive,horseFootprint,horseStep} from './horse-movement.js';
const zero={x:0,z:0,angle:0},fp=p=>horseFootprint(p,.70);
const bounds=[-5,5,-5,5],trunk={x:0,z:1.1,r:.38},field=collisionField([trunk],bounds);
test('opposite input backs up instead of turning into the tree',()=>{
 const cmd=horseDrive(0,Math.PI,1/60,false);assert.ok(Math.abs(cmd.angle)<1e-9);assert.ok(cmd.factor<0);
 assert.ok(horseDrive(0,Math.PI,1/60,true).factor<0);
});
test('existing overlap can reverse without changing heading',()=>{
 assert.ok(!field.allows(fp(zero),[]));
 let p=zero;
 for(let i=0;i<12;i++){const next=horseStep(p,0,-.07,0,fp,field);assert.ok(next);p=next}
 assert.ok(p.z<-.8);assert.ok(field.allows(fp(p),[]));
});
test('healthy mounted movement cannot enter tree or creep through it',()=>{
 let p={x:0,z:-1,angle:0};
 for(let i=0;i<240;i++)p=horseStep(p,0,.055,0,fp,field)||p;
 assert.ok(p.z<0&&p.z>-.65);assert.ok(fp(p).every(sample=>contact(sample,trunk).depth<1e-7));
});
test('healthy mounted movement cannot enter a fence or leave map bounds',()=>{
 const wall={x:0,z:0,w:4,d:.20},barrier=collisionField([wall],bounds);
 let p={x:0,z:-2,angle:0};
 for(let i=0;i<240;i++)p=horseStep(p,0,.07,0,fp,barrier)||p;
 assert.ok(p.z<-.9&&p.z>-1.5);assert.ok(barrier.allows(fp(p),[]));
 let side={x:0,z:3,angle:0};
 for(let i=0;i<240;i++)side=horseStep(side,0,.07,0,fp,barrier)||side;
 assert.ok(side.z<4.1&&side.z>3.8);
});
test('reverse between two overlapping trunks without creating new overlap',()=>{
 const sides=[{x:-.27,z:1.10,r:.36},{x:.27,z:1.04,r:.36},{x:0,z:-1.02,r:.13}];
 const grove=collisionField(sides,bounds);assert.ok(!grove.allows(fp(zero),[]));
 let p=zero;
 for(let i=0;i<25;i++)p=horseStep(p,0,-.06,.014,fp,grove)||p;
 assert.ok(p.z<-.25);assert.ok(fp(p).every(v=>contact(v,sides[2]).depth<1e-7));
});

