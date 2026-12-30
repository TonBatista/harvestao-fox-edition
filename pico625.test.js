import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{survey:'7'}}};
const {outsideWalkable:w,paths,valleyHeight:h,picoLip}=await import('./v5-layout.js');
const {stage,breadth,reachZ,spans}=await import('./east-spill.js');
const {protectRim}=await import('./pico-rescue.js');
const {recoverTractorOnce}=await import('./tractor-recovery.js');
const {freshState}=await import('./simulation.js');
test('Pico: borda contínua, cume e trilha',()=>{
 for(let z=-144;z<=-28;z+=.125)if(z< -53||z> -44)for(let r of [.23,.71])assert.equal(w(picoLip(z)-r+.01,z,r,r>.3),false);
 assert.ok(w(131,-107));assert.ok(!w(131,-107,.6,true));assert.ok(w(112,-82));
});
test('Canal leste: área e profundidade, sem passagem fantasma',()=>{
 assert.equal(spans.length,1);assert.equal(spans[0][0],2);
 let now=0,old=0;
 for(let x=7;x<48;x+=.05){
  now+=breadth(x)*.1;old+=.1*(2.42+.38*Math.sin((x-7)*.17)**2);
  assert.ok(h(x,reachZ(x),true)<stage(x));assert.ok(stage(x)>=stage(x+.01));
  assert.equal(w(x,reachZ(x)),false);
 }
 assert.ok(now/old>2.9&&now/old<3.1);
});
test('Acesso noroeste e vão claro: inclinação e folga',()=>{
 let path=paths[11].slice(5);
 for(const [i,[x,z]] of path.entries()){
  if(!i)continue;const [a,b]=path[i-1],n=Math.ceil(Math.hypot(x-a,z-b)*10);let last=h(a,b);
  for(let j=1;j<=n;j++){
   const u=a+(x-a)*j/n,v=b+(z-b)*j/n,y=h(u,v);
   assert.ok(w(u,v,1.35,true));assert.ok(Math.abs(y-last)<.027);last=y;
  }
 }
});
test('Resgate seletivo com carreta e backup exato, recarga estável',()=>{
 for(const [x,z] of [[139,-70],[37,-99],[23,-102],[2,-104]]){
  const s=freshState(false);s.region='valleyTrail';s.player={x,z};s.tractorRecoveryVersion=1;
  s.tractor={area:s.region,x,z,angle:Math.PI,trailer:true,trailerX:x,trailerZ:z+2.9,trailerAngle:Math.PI,fuel:27,load:['hay']};
  const raw=JSON.stringify(s,null,1),map=new Map([['save',raw]]),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  assert.equal(protectRim(s,store,'save'),x!==2);assert.equal(recoverTractorOnce(s),x!==2);
  assert.equal(s.tractor.area,x===2?'valleyTrail':'farm');assert.equal(s.tractor.fuel,27);assert.deepEqual(s.tractor.load,['hay']);
  if(x!==2)assert.equal(map.get('save-before-pico625'),raw);
  const second=JSON.parse(JSON.stringify(s));assert.equal(recoverTractorOnce(second),false);assert.deepEqual(second,JSON.parse(JSON.stringify(s)));
 }
});
test('Gruta: subida e descida a pé, costão vedado a rodas',()=>{
 for(let i=0;i<=350;i++){
  const x=110+.08*i,z=-34-.06*i;
  assert.ok(w(x,z),String(i));
  assert.ok(Math.abs(h(x,z)-h(x+.08,z-.06))<.045);
  if(i>78)assert.ok(!w(x,z,.5,true));
 }
 assert.equal(w(138,-55),true);
 assert.ok(!w(138,-58)&&!w(138,-52));
});
