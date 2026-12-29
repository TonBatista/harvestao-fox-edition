import {civic} from './architecture7.js';
import {blossom,shadow,yard,shrubbery} from './garden-art7.js';
import {surveyActive,policeLevel,hall as town,police,garden} from './survey7.js';
import {addResident} from './new-residents.js?v=0.60.25';
export function civicSquare(k,state){
 const f=k.fixed;
 for(const side of [-1,1]){
  if(surveyActive){
   const [cx,cz]=side<0?town:police,H=policeLevel;
   shadow(k,cx,cz,11,8,H+.05);
   for(const t of [-1,1]){
    blossom(k,cx+t*4.46,cz-1,1.17,side<0?1:4,H);
    k.roundSolid(cx+t*4.46,cz-1,.26);
    shrubbery(k,cx+t*4.58,cz+.49,H);
    shrubbery(k,cx+t*3.44,cz-3.27,H);
    yard(k,cx+3.8*t,cz+1.77,.8,H);
   }
  }
  const first=f.children.length;
  const hall=side<0,[x,z]=hall?town:police;
  const title=hall?'Prefeitura':'Destacamento de polícia';
  const trim=hall?'#985634':'#385973';
  if(surveyActive)civic(k,x,z,hall);else k.house(x,z,7,4.4,hall?'#f0d6a8':'#dce3e1',trim);
  if(surveyActive)for(const t of [-1,1]){
   for(let j=0;j<5;j++)k.box(f,j%2?'#d5a573':'#e3b984',x+t*(1.15+j*.52),.13,z+3.97,.49,.055,.41);
   k.box(f,hall?'#fff0c7':'#526b79',x+t*3,1.4,z+3.55,.26,2.53,.26);
   for(const dx of [1.24,3])k.box(f,'#ffdead',x+t*dx,2.56,z+3.55,.48,.15,.46);
  }
  k.box(f,'#baac90',x,.04,z+3.1,7.4,.13,2.1,'stone');
  k.box(f,trim,x,2.75,z+2.94,7.48,.22,1.85,'wood');
  for(const u of [-3,-1.24,1.24,3]){
   k.cyl(f,'#f6ebd2',x+u,1.4,z+3.55,.115,2.6,'stone');
   for(const y of [.24,2.51])k.box(f,trim,x+u,y,z+3.55,.34,.22,.34,'stone');
   k.roundSolid(x+u,z+3.55,.16);
  }
  if(hall){
   k.cyl(f,'#887967',x+4,.5+2,z+3,.047,5);
   k.box(f,'#44845a',x+4.74,4.47,z+3,1.46,.9,.028,'fabric');
   k.box(f,'#f1c44e',x+4.74,4.47,z+3,.59,.59,.05).rotation.z=.785;
   k.ball(f,'#405785',x+4.74,4.47,z+3,.2,.2,.05);
   k.roundSolid(x+4,z+3,.08);
   addResident(k,'mayor',state,{id:'mayor',name:'Prefeito',x:x+2,z:z+4.5,indoors:true,skin:'#b67954',hair:'#b7aea1',shirt:'#546e80',glasses:true,text:'Bem-vindo a Santa Cruz! Ao sul da prefeitura, o caminho leva à Matriz e ao coreto.'});
  }else if(!surveyActive){
   k.box(f,trim,x,3.1,z+3.77,1.17,.98,.1);
   k.box(f,'#f4cb73',x,3.1,z+3.86,.53,.53,.08).rotation.z=.785;
  }
  if(!surveyActive)k.sign(x-2.4,z+4.5,title);
  if(policeLevel)for(const o of f.children.slice(first)){
   o.position.y+=policeLevel;o.updateMatrix();
  }
  k.interact({x,z:z+3.6,label:title,type:'info',data:{text:hall?'Paço municipal de Santa Cruz da Conceição.':'Polícia • destacamento de Santa Cruz.'}});
 }
 for(const [x,z,title] of [[...garden,'Praça Papa João Paulo II'],[-16,100,'Praça São Benedito']]){
  const first=f.children.length;
  for(const side of [-1,1]){
   const u=x+side*4.7;
   k.box(f,'#b9ac93',u,.13,z,3,.27,4,'stone');
   k.box(f,'#83a75f',u,.28,z,2.74,.09,3.74,'moss');
   k.solid(u,z,3,4);
   for(let j=0;j<10;j++)k.plant(u+Math.cos(j*2.4),z+Math.sin(j*2.4)*1.45,.56,j%2?'#e9b768':'#d67273');
   if(surveyActive)blossom(k,u,z,1.15,side<0?0:3);else k.tree(u,z,.77);
  }
  k.sign(x-2.9,z+2.6,title);
  if(z<0&&surveyActive)for(const o of f.children.slice(first)){o.position.y+=policeLevel;o.updateMatrix()}
  k.interact({x:x-2,z:z+2.6,type:'info',label:title,data:{text:title+' · Santa Cruz da Conceição'}});
 }
}
