import {storefront} from './architecture7.js';
export function counter(k,x,z){
 const bakery=x<0,F=k.fixed,paint=bakery?'#ae5336':'#388576';
 const label=bakery?'Padaria':'Sorveteria';
 const shop=k.house(x,z,3.25,2.45,bakery?'#f1cb85':'#edd8bb',paint,null,bakery);
 storefront(k,shop,bakery);
 for(let i=-5;i<=5;i++){
  const u=x+i*.294,c=i%2?paint:'#fff0ce';
  k.box(F,c,u,1.89,z+1.54,.296,.07,.98 ,'plain').rotation.x=.24;
  k.box(F,c,u,1.69,z+2,.296,.21,.07 ,'plain');
 }
 for(const side of [-1,1])k.cyl(F,'#805631',x+side*1.54,.86,z+1.86,.049,1.72,'wood');
 k.box(F,paint,x,.49,z+1.55,2.9,.94,.66,'wood');
 k.box(F,'#976445',x,1,z+1.55,3.12,.1,.74,'wood');
 for(let i=-3;i<=3;i++){
  const u=x+i*.38;
  if(bakery){
   k.ball(F,'#d08b44',u,1.14,z+1.57,.16,.11,.24);
   for(let j=-1;j<=1;j++)k.box(F,'#ffe092',u,1.246,z+1.57+j*.1,.16,.016,.02).rotation.y=.36;
  }else{
   k.cyl(F,'#c1c6be',u,1.11,z+1.55,.175,.16);
   k.ball(F,['#f5db92','#e88792','#96604a','#a6c99a'][Math.abs(i)],u,1.18,z+1.55,.15,.13,.15);
  }
 }
 k.sign(x+1.55,z+2,label);
 k.interact({x,z:z+2.29,label,type:'info',radius:1.12,data:{text:bakery?'Pão de milho e broas da casa, assados aqui na praça.':'Sabores da casa • goiaba, chocolate, milho e limão.'}});
}
