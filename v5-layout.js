import {ridge,blockedSlope} from './serra-course.js';
import {channel,cutBank,archDistance,ramp} from './canyon.js';
// Distances are in the original character's metres. The coordinates inside
// each district deliberately stay local (NPC paths, vehicles, crops and doors).
export const districts={
 village:[0,0,-37,37,-27,94],farm:[-85,51,-22,26,-26,26],
 haras:[-74,-15,-25,25,-24,24],lake:[-108,-98,-50,50,-38,51],
 beach:[110,80,-51,17,-15,15],mountain:[77,-87,-17,17,-16,16],
 valleyTrail:[0,0,-232,159,-145,144]
};
export const sectors=Object.keys(districts).filter(id=>id!=='valleyTrail');
export function distance(id,x,z){
 const [u,v,l,r,t,b]=districts[id];return Math.hypot(Math.max(0,u+l-x,x-u-r),Math.max(0,v+t-z,z-v-b))
}
export const locate=(x,z)=>sectors.find(id=>distance(id,x,z)===0)||'valleyTrail';
export const paths=[
 // Lengthwise and cross-valley loops
 [[-37,-12.75],[-46,-12.75],[-49,-8],[-51,12],[-54,16],[-59,17.8],[-70,17.8],[-74,16],[-74,9]],
 [[-54,22],[-54,36],[-59,36]],
 [[-54,36],[-54,72],[-49,81],[-42,81],[-37,78]],
 [[-107,59],[-118,45],[-117,17],[-124,-16],[-167,-50],[-167,-118.5],[-158,-118.5]],
 [[-74,16],[-110,16],[-110,-22],[-103,-43],[-88.5,-47]],
 [[-73,77],[-61,94],[-51,114.5],[-37,114.5],[0,105],[0,94]],
 [[0,105],[32,115],[43,104],[49,104],[55,104],[55,89],[59,89]],
 [[37,6.8],[50,6.8],[65,17],[74,31],[80,43],[87,53],[98,65]],
 [[50,6.8],[60,-4],[55,-11],[40,-17],[45,-27],[61,-31],[53,-41],[87,-41],[96,-50],[80,-58],[75,-63],[87,-71]],
 [[96,-50],[108,-63],[99,-71],[112,-82],[106,-101],[113,-105],[113,-110]],
 [[87,-41],[110,-34],[110,-11],[99,-4],[69,2],[65,17]],
 [[113,-110],[113,-116],[94,-119],[76,-119],[65,-116],[58,-107],[38,-107],[23,-81],[11,-58],[0,-51],[0,-34]],
 [[-108,-136],[-50,-140],[-50,-112],[-40,-93],[-25,-93],[11,-58]],
 [[-58,-117],[-48,-96],[-49,-66],[-44,-61],[-20,-61],[0,-51]],
 [[-49,-66],[-44,-39],[-46,-12.75]],
 [[37,83],[47,83],[53,89],[55,89]],
 [[87,53],[96,44],[102,47],[102,54],[107,65]],
 // Atalhos de caminhada. A estrada da serra ainda passa pela ponte.
 [[-54,16],[-54,22]],
 [[-54,36],[-40,36],[-39.1,35.7],[-38.55,34.9],[-38.45,33],[-39.6,23],[-39.6,19],[-39.25,17.6],[-38.3,16.55],[-37,16.18]],
 [[0,-51],[30,-57],[41,-71],[61,-71],[67,-68],[75,-68],[87,-71]],
 [[-49,-66],[-51,-48],[-59,-43],[-88.5,-47]],
 [[-117,17],[-110,16]],
 [[37,59],[82,59],[87,53]],
 [[-82,-39],[-82,-46.12]],
 [[-39.6,19],[-39,11],[-38.2,-12.75]],
 [[-12,-27],[-12,-32],[-10,-34],[10,-34],[12,-32],[12,-27]]
];
export const homes={
 'farm:village':[[-104,12],[-98,12],[-92,12],[-86,12],[-80,12],[-63.6,12,.18]],
 'mountain:village':[[43,-4],[49,-4],[59,6],[80,13,.32]],
 'beach:village':[[46,55],[52,55],[58,55],[64,55],[70,55],[76,55]],
 'lake:mountain':[[-53.7,-79,-.18]],'beach:farm':[[43,100],[49,100]],'farm:mountain':[[-115.5,-18,.27]]
};
// O modelo tem a porta meio metro à esquerda do centro da fachada.
export function lanePoint(x,z,angle,forward){
 return [x-.5*Math.cos(angle)+forward*Math.sin(angle),z+.5*Math.sin(angle)+forward*Math.cos(angle)];
}
export function closest(path,x,z){
 let d=1e5,a,b;
 for(let i=1;i<path.length;i++){
  const [u,v]=path[i-1],dx=path[i][0]-u,dz=path[i][1]-v,p=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz));
  const X=u+p*dx,Z=v+p*dz,D=Math.hypot(X-x,Z-z);if(D<d){d=D;a=X;b=Z}
 }
 return [d,a,b]
}
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function ravine(x,z){
 return channel(x,z)?.d??100;
}
export const shoreX=z=>111.3+Math.sin((z-80)*.19)*1.05+Math.cos((z-80)*.36)*.42+32*smooth((53-z)/43)-19*smooth((z-97)/29);
export const shoreZ=x=>133+5*Math.sin(x*.046)+2*Math.cos(x*.11);
const farmAprons=[[-59,36],[-73,77],[-107,59]];
function valleyBase(x,z,ground=false){
 const ridge=smooth((x-27)/44)*smooth((-z+8)/75);
 let y=8.5*ridge+smooth((-z-77)/38)*3.5+smooth((-z-95)/22)*4.2*smooth((x-80)/22);
 const hills=(Math.sin(x*.145)+Math.cos(z*.16)+.6*Math.sin(.14*x-.18*z))*.245;
 y+=hills*(1+ridge*.65);
 const m=distance('mountain',x,z);
 y+=(8.5+3.5*smooth((-z-88)/14)-y)*(1-smooth(m/20));
 y+=(.48*clamp((-z-24)/3)-1.2*clamp((z-22.4)/4.4)-y)*(1-smooth(distance('village',x,z)/14));
 y*=smooth(Math.min(distance('haras',x,z),distance('lake',x,z),distance('farm',x,z),distance('beach',x,z))/10);
 // O terreno e o piso da fazenda se encontram no nível zero nos três portões.
 for(const [u,v] of farmAprons){
  const gap=Math.max(Math.abs(x-u),Math.abs(z-v));
  if(gap<9)y*=smooth((gap-4.5)/4.5);
 }
 if(x<-37&&x>-44&&z>17&&z<35){
  const band=smooth((-37-x)/1.8)*smooth((x+44)/3);
  y+=(-1.2*smooth((z-19)/13)-y)*band*smooth((z-17)/3)*smooth((35-z)/4);
 }
 y=cutBank(y,x,z,ground);
 return y
}
// Nivelar cada fileira de casas e a calçada como uma única superfície.
// Índice por faixa de Z para evitar percorrer todos os lotes por vértice.
const terraces=new Map();
for(const lots of Object.values(homes)){
 for(const z of new Set(lots.map(p=>p[1]))){
  const row=lots.filter(p=>p[1]===z).map(p=>p[0]);
  const h=row.reduce((sum,x)=>sum+valleyBase(x,z),0)/row.length;
  for(let i=z-5;i<=z+7;i++){
   if(!terraces.has(i))terraces.set(i,[]);
   for(const x of row)terraces.get(i).push({x,z,h});
  }
 }
}
export function valleyHeight(x,z,ground=false,water=false){
 let y=valleyBase(x,z,ground);
 const row=terraces.get(Math.floor(z));
 if(row){
  let weight=0,target=y;
  for(const lot of row){
   const edge=Math.max(Math.abs(x-lot.x)-3,Math.abs(z-lot.z-1.1)-3.45);
   const w=1-smooth(edge/2.4);
   if(w>weight){weight=w;target=lot.h}
  }
  y+=(target-y)*weight;
 }
 // Uma única cota transversal evita a depressão da vila sob a curva.
 if(z>=-40&&z<=48&&x>-53&&x<-30){
  const level=.48*(1-smooth((z+27)/5))-.68*smooth((z-14)/22);
  const apron=smooth((x+53)/5)*smooth((-37-x)/1.55)*smooth((z+40)/6)*smooth((48-z)/10);
  y+=(level-y)*apron;
  // Mesma superfície na bifurcação e na entrada do canal da vila.
  if(z<=-27)y+=(.48-y)*smooth((z+40)/6)*smooth((x+46)/6)*smooth((-30-x)/1.5);
 }
 if(x>-52&&x< -22&&reaches.some(([a,b])=>z>=a&&z<=b)){
  const bank=brookX(z),d=bankDistance(x,z);
  if(d<4.05){
   const crossing=bridges.find(c=>Math.abs(z-c)<4.25);
   if(crossing!=null){
    const h=crossing===36?-.68:crossing===-12.75?0:valleyBase(bank,crossing);
    y+=(h-y)*smooth((4.05-d)/1.37)*smooth((4.25-Math.abs(z-crossing))/1.95)
   }
   if(ground)y-=.84*smooth((2.24-d)/.86);
   if(!ground&&!water&&crossing!=null&&Math.abs(z-crossing)<=2.3)
    y+=.40*smooth((3.24-Math.abs(x-brookX(crossing)))/2.2);
  }
 }
 // A treliça está a 9 m, o piso da Serra a 8,5. A transição termina
 // nas duas faces do canto sudoeste da região, fora do vão.
 if(x>=58&&x<70&&z>=-108&&z< -62){
  const ease=smooth((x-58)/2)*(1-smooth((x-64)/6))*smooth((z+108)/5)*(1-smooth((z+67)/5));
  // A borda oeste acompanha o mesmo perfil de serraHeight, inclusive
  // acima do pinheiro. A faixa termina antes do canal da cachoeira.
  const west=8.5+3.5*smooth((-z-88)/14);
  y+=(west-y)*ease;
 }
 const sea=Math.min(shoreX(z)-x,shoreZ(x)-z);
 y+=(16.2-y)*(1-smooth((Math.max(Math.abs(x-113),Math.abs(z+110))-4)/6));
 if(!ground&&seaDeck(x,z))return .065;
 return ridge(y*smooth((sea-1)/12)-.63*smooth((.2-sea)/1.65),x,z,ground)
}
export const seaDeck=(x,z)=>x>=103.8&&x<=118.2&&z>=45&&z<=50.5;
// O vão sob o tabuleiro não é chão. O raio acompanha cada roda e cada pé.
export function outsideWalkable(x,z,r=.23,mounted=false){
 const [,,left,right,top,bottom]=districts.valleyTrail;
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<left+r||x>right-r||z<top+r||z>bottom-r)return false;
 if(blockedSlope(x,z,r,mounted)||wetBank(x,z,r))return false;
 if((x>shoreX(z)-.22-r||z>shoreZ(x)-.22-r)&&!seaDeck(x,z))return false;
 if(mounted&&Math.abs(x-87)<1.65+r&&z>=-22&&z<-12+r)return false;
 if(!mounted&&ramp(x,z))return true;
 return ravine(x,z)>=6.45+r||Math.abs(z+41)+r<=1.54||archDistance(x,z)+r<=2.8;
}
export function trailSupports(area,points){
 const origin=districts[area];
 if(!origin)return true;
 for(const p of points){
  const x=origin[0]+p.x,z=origin[1]+p.z;
  if(locate(x,z)==='valleyTrail'&&!outsideWalkable(x,z,p.r,true))return false;
 }
 return true;
}
// The upper reach meets the authors' channel at (-33,-27). The southern
// branch skirts the lower village. Bridge intervals are shared with collision.
export const reaches=[[-168,-27],[-34,130]];
export function forkX(z){
 if(z< -21)return -33+6*Math.sin(-7/16)-6.16*smooth((z+34)/13);
 if(z< -10)return -41.7;
 if(z<24)return -41.7-4.1*smooth((z+10)/23)+.8*smooth((z-13)/11);
 return -45+2.1*Math.sin((z-24)/7)
}
function bankDistance(x,z){
 const d=Math.abs(x-brookX(z));
 return z>=-34&&z<=-27?Math.min(d,Math.abs(x-forkX(z))):d
}
export function brookX(z){return z<=-27?-33+6*Math.sin((z+27)/16):forkX(z)}
export const bridges=[-93,-61,-12.75,36,81.0,114.5];
export const overBrook=z=>bridges.some(v=>Math.abs(z-v)<=2.1);
export function wetBank(x,z,r=.23){
 if(x< -52||x> -22||!reaches.some(([a,b])=>z>=a&&z<=b))return false;
 return bankDistance(x,z)<1.43+r&&!bridges.some(v=>Math.abs(z-v)+r<=2.22)
}
