import {channel,level} from './canyon.js';

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const mouth=(x,z)=>[x,z,level(channel(x,z).s)];
// X, Z, cota da lâmina. As duas costuras da Montanha da Lua usam a origem (77,8.5,-87).
export const upper=[mouth(45,-131),[53,-131,17.42],[66,-129,17.23],[80,-126,17.05],
 [84,-124,16.96],[85,-122,16.9],[85,-115,16.81],[89,-108,16.6],[89,-103,16.39]];
export const lower=[[71.1,-71,8.52632],[71.1,-70.5,7.92],[71.1,-65,6.9],[69,-61,6.2],[71,-56,5.1],
 [77,-51,4.1],[80,-46,3.3],[80,-37,2.4],[78,-33,1.8],mouth(72,-29)];
export const decks=[[85,-119,18.1],[71.1,-68,8.5],[80,-41,4.8]];
export const switchbacks=[[112,-82,8.6]];
for(let i=0;i<=80;i++){
 const u=i/16;
 switchbacks.push([125-6*Math.cos(Math.PI*u),-82-5*u-1.34*smooth((u-4.25)/.42)*(1-smooth((u-4.67)/.33)),8.6+3.8*(u-Math.sin(2*Math.PI*u)*.105)]);
}
function spans(line){
 return line.slice(1).map(([a,b,h],i)=>{
  const [x,z,y]=line[i],u=a-x,v=b-z;
  return {x,z,y,u,v,r:1/(u*u+v*v),dh:h-y};
 });
}
const up=spans(upper),down=spans(lower),trail=spans(switchbacks);
function nearest(line,x,z){
 let d=10000,y=0;
 for(const p of line){
  const a=x-p.x,b=z-p.z,t=Math.max(0,Math.min(1,(a*p.u+b*p.v)*p.r));
  const dd=(a-t*p.u)**2+(b-t*p.v)**2;
  if(dd<d){d=dd;y=p.y+t*p.dh}
 }
 return {d:Math.sqrt(d),y};
}
const far={d:100,y:0};
export function stream(x,z){
 if(x<35||x>101)return far;
 if(z>=-142&&z<=-103)return nearest(up,x,z);
 if(z>=-71&&z<-20&&x>59)return nearest(down,x,z);
 return far;
}
export const hike=(x,z)=>x>=110&&x<=139&&z>=-115&&z<=-75?nearest(trail,x,z):far;
export function ridge(y,x,z,ground){
 if(x>=114&&x<139&&z>=-115&&z<-77){
  const t=hike(x,z),slope=8.6+Math.min(19,Math.max(0,(-z-82)*.76));
  const edge=Math.min((x-114)/5,(139-x)/7,(z+115)/6,(-77-z)/4);
  const h=t.y+(slope-t.y)*smooth((t.d-.78)/1.65);
  y+=(h-y)*smooth(edge);
  const pad=Math.max(Math.abs(x-131)-1.75,Math.abs(z+107)-1.6);
  y+=(27.6-y)*smooth(1-pad/1.25);
 }
 const c=stream(x,z);
 const upperRamp=Math.abs(z+119)<8&&Math.abs(x-85)<20;
 const eastRamp=Math.abs(z+41)<8&&x>=80&&x<96;
 if(c.d>10&&!upperRamp&&!eastRamp)return y;
 const main=channel(x,z);
 // Junto à costura norte, a encosta termina antes da parede lateral da região.
 const seam=z<-100?smooth((-z-103)/4)+smooth((94-x)/2):1;
 const weight=Math.min(1,seam)*(main?smooth((main.d-1.7)/1.7):1);
 // A encosta usa uma cota contínua além das curvas, mesmo quando muda a seção mais próxima.
 const bank=z<-100?17.95:8.2-.148*(z+71);
 const shelf=c.y+1.28+(bank-c.y-1.28)*smooth((c.d-2.2)/2.8);
 y+=(shelf-y)*weight*smooth((10-c.d)/7)*smooth((Math.abs(z+71)+.05)/4);
 for(const [a,b,h] of decks){
  const dx=Math.abs(x-a),dz=Math.abs(z-b);
  const width=b===-119?20:b===-41&&x>=80?16:8;
  const verge=b===-68?5:8;
  if(dx>=width||dz>=verge)continue;
  if(!ground&&dx<=3.8&&dz<=2.55)return h;
  y+=(h-y)*smooth((width-dx)/(width-4))*smooth((verge-dz)/(verge-2.65));
 }
 const depth=.55*smooth(Math.abs(z+71)/2);
 const bed=c.y-depth;
 return y+(bed-y)*smooth((2.14-c.d)/.98);
}
export function blockedSlope(x,z,r,mounted){
 if(x>116-r&&x<136+r&&z>-111-r&&z<-79+r)
  return mounted||hike(x,z).d+r>1.43&&Math.hypot(x-131,z+107)+r>1.95;
 if(stream(x,z).d>=1.78+r)return false;
 return !decks.some(([a,b])=>Math.abs(x-a)<3.85&&Math.abs(z-b)+r<=2.43);
}
