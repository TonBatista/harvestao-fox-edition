// Distância ao longo do leito, em metros. O último trecho deságua no mar a leste.
const nodes=[[46,-170],[48,-146],[44,-126],[49,-104],[47,-89],[51,-77],[51,-66],[62,-60],[68.9,-51],[70.68,-33],[72,-29],[75,-26],[79,-25],[94,-25],[104,-22],[116,-22],[129,-25],[145,-24]];
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
let length=0;
const spans=nodes.slice(1).map(([u,v],i)=>{
 const [x,z]=nodes[i],dx=u-x,dz=v-z,n=Math.hypot(dx,dz),s=length;
 length+=n;
 return {x,z,a:dx/n,b:dz/n,n,s,l:Math.min(x,u)-36,r:Math.max(x,u)+36,t:Math.min(z,v)-36,d:Math.max(z,v)+36};
});
export const channelLength=length;
const bridge=spans[8].s+10;
export function level(s){
 return 12*smooth((60-s)/18)+.024+Math.max(0,length-s)*.005+4.9*smooth((bridge-s-14)/101);
}
export function section(s){
 const p=spans.find(p=>s<=p.s+p.n)||spans.at(-1),t=s-p.s;
 return {x:p.x+p.a*t,z:p.z+p.b*t,nx:p.b,nz:-p.a};
}
export function channel(x,z,radius=15){
 if(x<44-radius||z>-21+radius)return null;
 let d2=radius*radius,s=0;
 for(const p of spans){
  if(x<p.l||x>p.r||z<p.t||z>p.d)continue;
  const u=x-p.x,v=z-p.z,t=Math.max(0,Math.min(p.n,u*p.a+v*p.b));
  const dd=(u-t*p.a)**2+(v-t*p.b)**2;
  if(dd<d2){d2=dd;s=p.s+t}
 }
 return d2<radius*radius?{d:Math.sqrt(d2),s}:null;
}
// x, z, eixo norte-sul, acabamento. A mesma faixa guia a malha e as rodas.
export const crossings=[[48,-107,false,'stone'],[51,-71,false,'truss'],[110,-22,true,'stone']];
export function archDistance(x,z){
 let min=100;
 for(const [a,b,ns] of crossings){
  const u=x-a,v=z-b;
  if(Math.abs(ns?v:u)<11)min=Math.min(min,Math.abs(ns?u:v));
 }
 return min;
}
export const ramp=(x,z)=>Math.abs(x-87)<=1.35&&z>=-21.4&&z<=-12;
export function cutBank(y,x,z,ground){
 if(Math.abs(x-87)<5&&z>=-12&&z<-3){
  const w=smooth((5-Math.abs(x-87))/3)*smooth((-3-z)/9);
  y+=(3.5-y)*w;
 }
 const c=channel(x,z,z<-42?36:15);if(!c)return y;
 const {d,s}=c,h=level(s),rim=12*smooth((60-s)/18)+4.8+7.1*smooth((bridge-s-12)/48)-4.8*smooth((s-bridge-25)/65);
 // O talude externo começa longe da borda. A parede de rocha e o leito mantêm seu perfil.
 const reach=14+21*smooth((-z-42)/17);
 const shoulder=4.8+4.2*smooth((-z-46)/23)+2.9*smooth((-z-76)/25)+12*smooth((-z-110)/18);
 const grade=rim+(shoulder-rim)*smooth((-z-48)/18);
 let top=y+(grade-y)*smooth((reach-d)/(reach-7));
 // O tabuleiro fica nivelado também no sentido transversal.
 if(d<11&&archDistance(x,z)<5){
  const target=z< -90?11.9:z< -55?9:3;
  top+=(target-top)*smooth((5-archDistance(x,z))/2)*smooth((11-d)/4);
 }
 if(!ground&&Math.abs(z+41)<=2.92&&Math.abs(x-70)<=6.8)return 4.8;
 if(d>6.55&&!(Math.abs(x-87)<2.7&&z>=-22.5&&z<=-11))return top;
 const lip=.15*Math.sin(s*1.3)+.12*Math.cos(s*.57);
 const bank=h-.52+.76*smooth((d-1.15)/1.36);
 const shelf=h+(top-h)*.36;
 const low=bank+(shelf-bank)*smooth((d-2.65+lip)/1.15);
 const rock=low+(top-low)*smooth((d-4.6+lip)/1.85);
 let height=!ground&&archDistance(x,z)<=(Math.abs(z+71)<4?3.36:2.93)?top:rock;
 // Patamar da margem sul. O último metro é plano, acima da linha da água.
 if(Math.abs(x-87)<2.7&&z>-22.5&&z<-11){
  const blend=smooth((2.7-Math.abs(x-87))/1.15)*smooth((z+22.5)/1.1)*smooth((-11-z));
  const grade=1.95+1.55*smooth((z+20)/8);
  height+=(grade-height)*blend;
 }
 return height;
}
