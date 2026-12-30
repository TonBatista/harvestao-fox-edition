import test from 'node:test';
import assert from 'node:assert/strict';
import {paving,walkUV} from './plan7-paving.js';

test('Todos os pisos respeitam as mesmas quebras de greide na vila',()=>{
 const breaks=[-26,-25,-24,-23,31,32,33,34,35,36];
 for(const [kind,data] of Object.entries(paving)){
  assert.equal(data.length%6,0);
  for(let i=0;i<data.length;i+=6){
   const z=[data[i+1],data[i+3],data[i+5]];
   assert.ok(!breaks.some(b=>Math.min(...z)<b&&Math.max(...z)>b),kind+' '+i);
  }
 }
});

test('As ondas atravessam as duas direções da calçada da praça',()=>{
 const d=paving.walk;
 assert.equal(walkUV.length,d.length);
 for(const horizontal of [false,true]){
  let samples=0;
  for(let i=0;i<d.length;i+=6){
   const [x,z,a,b,c,e]=d.slice(i,i+6);
   if(horizontal?!(Math.abs(x)<7&&z>29.75&&z<30.86):!(Math.abs(z)<6&&x>-19.87&&x< -18.72))continue;
   const det=(a-x)*(e-z)-(c-x)*(b-z);
   if(Math.abs(det)<.05)continue;
   const du=walkUV[i+2]-walkUV[i],dv=walkUV[i+4]-walkUV[i];
   const dx=(du*(e-z)-dv*(b-z))/det,dz=((a-x)*dv-(c-x)*du)/det;
   assert.ok(Math.abs(Math.abs(horizontal?dx:dz)-1/3.24)<.002);
   assert.ok(Math.abs(horizontal?dz:dx)<.002);
   samples++;
  }
  assert.ok(samples>1);
 }
});

test('A ligação oeste não deixa ilhas de calçada entre as duas pistas',()=>{
 for(const kind of ['walk','curb','ochre']){
  const data=paving[kind];
  for(let i=0;i<data.length;i+=2){
   const x=data[i],z=data[i+1];
   assert.ok(!(x< -36.12&&z> -12.75&&z<36),kind+' '+x+','+z);
  }
 }
});
