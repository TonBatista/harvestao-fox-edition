import test from 'node:test';
import assert from 'node:assert/strict';
import {channel,level,channelLength} from './canyon.js';
import {upper,lower,switchbacks,decks} from './serra-course.js';
import {course} from './serra.js';
import {valleyHeight,outsideWalkable,trailSupports} from './v5-layout.js';
import {tractorFootprint} from './vehicle-collisions.js';
import {chassis} from './pickup.js';

function sample(line,check){
 for(let i=1;i<line.length;i++)for(let j=0;j<=80;j++){
  check(...line[i-1].map((v,k)=>v+(line[i][k]-v)*j/80));
 }
}
test('bifurcação e foz coincidem com o rio e a lâmina desce sem barragens',()=>{
 for(const [x,z,h] of [upper[0],lower.at(-1)]){
  const c=channel(x,z);
  assert.ok(c.d<.01);
  assert.equal(level(c.s),h);
 }
 for(let s=0;s<channelLength;s+=.1)assert.ok(level(s)>=level(s+.1));
 assert.deepEqual(upper.at(-1),[77+course[0][0],-87+course[0][2],8.5+course[0][1]]);
 for(const line of [upper,lower]){
  let last=Infinity;
  sample(line,(x,z,h)=>{
   assert.ok(h<=last+1e-6);
   assert.ok(valleyHeight(x,z,true)-.048<h,`leito ${x},${z}`);
   last=h;
  });
 }
});
test('trilha de ida e volta a pé, sem passagem para os dois veículos',()=>{
 for(const line of [switchbacks,[...switchbacks].reverse()]){
  sample(line,(x,z,h)=>{
   assert.ok(outsideWalkable(x,z));
   if(x>=119){
    if(x<128||z>-104)assert.ok(Math.abs(valleyHeight(x,z)-h)<.01);
    for(const fn of [tractorFootprint,chassis])assert.ok(!trailSupports('valleyTrail',fn({x,z,angle:0})));
   }
  });
 }
});
test('vãos sobre o braço permitem caminhonete e trator nos dois sentidos',()=>{
 for(const [a,z,h] of decks){
  for(let i=-36;i<=36;i++){
   const x=a+i/10;
   assert.equal(valleyHeight(x,z),h);
   for(const fn of [tractorFootprint,chassis])for(const angle of [-Math.PI/2,Math.PI/2])
    assert.ok(trailSupports('valleyTrail',fn({x,z,angle})),`${x},${z}`);
  }
 }
});
test('água livre sob as longarinas e carretinha alinhada no tabuleiro',()=>{
 for(const [a,b,h] of decks){
  const line=b<-100?upper:lower;
  sample(line,(x,z,y)=>{
   if(Math.abs(z-b)<=2.64)assert.ok(h-y>.4);
  });
  for(const q of [-1,1])for(let j=-32;j<=32;j++){
   const p={x:a+j*.1,z:b,angle:q*Math.PI/2};
   const trailer={...p,x:p.x-q*2.6};
   assert.ok(trailSupports('valleyTrail',tractorFootprint(p,trailer)));
  }
 }
});
