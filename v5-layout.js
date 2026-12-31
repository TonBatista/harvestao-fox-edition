import {cut,closed,footway,pathHeight} from './costao.js';
import {clearReach,sculpt,poolLevel,studLevel,westBlend,westDrop,townRise,run} from './east-spill.js';
import {streetsEast} from './districts7.js';
import {axes} from './block7-data.js';
import {centralGrid,planned,remaining,eastGap,grade} from './plan7.js';
import {policeLevel,farmSite,studSite,ridgeSite,lakeOrigin,coastOrigin,mouth,hall,police,garden} from './survey7.js';
import {riverStage,delta} from './outlet7.js';
import {ridge,blockedSlope} from './serra-course.js';
import {channel,cutBank,archDistance,ramp} from './canyon.js';
// Distances are in the original character's metres. The coordinates inside
// each district deliberately stay local (NPC paths, vehicles, crops and doors).
export const districts={
 village:[0,0,-37,37,-27,94],farm:[...(planned?farmSite:[-85,51]),-22,26,-26,26],
 haras:[...(planned?studSite:[-74,-15]),-25,25,-24,24],lake:[...lakeOrigin,-50,50,-38,51],
 beach:[...coastOrigin,-51,17,-15,15],mountain:[...(planned?ridgeSite:[77,-87]),-17,17,-16,16],
 valleyTrail:[0,0,-139,159,-145,144]
};
export const districtDatum=id=>id==='mountain'?8.5:planned&&id==='lake'?poolLevel:planned&&id==='haras'?studLevel:0;
export const sectors=Object.keys(districts).filter(id=>id!=='valleyTrail');
export function distance(id,x,z){
 const [u,v,l,r,t,b]=districts[id];
 const cape=planned&&id==='beach'?Math.hypot(Math.max(94-x,x-127,0),Math.max(9-z,z-23,0)):Infinity;
 return Math.min(planned&&id==="village"?eastGap(x,z):Infinity,cape,Math.hypot(Math.max(0,u+l-x,x-u-r),Math.max(0,v+t-z,z-v-b)))
}
export const locate=(x,z)=>sectors.find(id=>distance(id,x,z)===0)||'valleyTrail';
const legacyPaths=[
 // Lengthwise and cross-valley loops
 [[-37,-12.75],[-46,-12.75],[-49,-8],[-51,12],[-54,16],[-59,17.8],[-70,17.8],[-74,16],[-74,9]],
 [[-54,22],[-54,36],[-59,36]],
 [[-54,36],[-54,72],[-49,81],[-42,81],[-37,78]],
 [[-107,59],[-118,45],[-117,17],[-124,-16],[-122,-49],[-116,-109],[-108,-118.5]],
 [[-74,16],[-110,16],[-110,-22],[-104,-42],[-82,-42],[-82,-39]],
 [[-73,77],[-61,94],[-51,114.5],[-37,114.5],[-16,100],[0,105],[0,94]],
 [[0,105],[32,115],[43,104],[55,89],[55,59],[55,33],[59,33]],
 [[37,6.8],[50,6.8],[65,5],[86,5],[98,9]],
 [[50,6.8],[60,-4],[55,-11],[40,-17],[45,-27],[61,-31],[53,-41],[87,-41],[96,-50],[80,-58],[75,-63],[87,-71]],
 [[96,-50],[108,-63],[99,-71],[112,-82],[106,-101],[113,-105],[113,-110]],
 [[87,-41],[110,-34],[110,-11],[99,-4],[86,5]],
 [[113,-110],[113,-116],[94,-119],[76,-119],[65,-116],[58,-107],[38,-107],[30,-77],[30,-54],[30,-39],[12,-32]],
 [[-58,-136],[-6,-141],[2,-131],[2,-97],[8,-77],[12,-54],[12,-32]],
 [[-8,-117],[2,-97]],
 [[-38.5,-47],[-37,-42],[-37,-34],[-38,-26],[-39,-12.75]],
 [[37,83],[47,83],[55,89]],
 [[86,5],[103,4],[107,9]],
 // Atalhos de caminhada. A estrada da serra ainda passa pela ponte.
 [[-54,16],[-54,22]],
 [[-54,36],[-40,36],[-39.1,35.7],[-38.55,34.9],[-38.45,33],[-39.6,23],[-39.6,19],[-39.25,17.6],[-38.3,16.55],[-37,16.18]],
 [[-37,-34],[-12,-34],[0,-34],[12,-34],[30,-39],[41,-71],[61,-71],[67,-68],[75,-68],[87,-71]],
 [[-82,-42],[-67,-42],[-57,-42],[-52,-43],[-47.5,-47]],
 [[-117,17],[-110,16]],
 [[37,59],[55,59],[82,59],[96,54],[96,42],[98,39]],
 [[-57,-42],[-54,-34],[-49,-12.75]],
 [[-39.6,19],[-39,11],[-38.2,-12.75]],
 [[-5,-47],[-5,-68],[8,-77]],
 [[-5,-54],[12,-54],[30,-54]],
 [[-12,-27],[-12,-34],[-5,-47],[12,-52],[12,-34],[12,-27]],
];
// Keep bridge indices stable for terrain, old saves and road cues.
function surveyPaths(){
 const a=legacyPaths.slice();
 a[0]=[...a[0].slice(0,-2),[-75,16],[-75,6]];
 a[4]=[[-75,16],[-110,16],[-110,-22],[-104,-44],[-82,-44],[-82,-42]];
 a[5]=[axes[1].at(-1),...a[5].slice(2)];
 a[6]=[[0,105],[32,115],[43,104],[55,89],[55,70],[55,59],[55,28.5],[82,28.5],[88,27],[93,20],[94,18]];
 a[7]=[[37,6.8],[78,6.8],[82,6.8],[86,5],[92,9],[93,16],[94,18]];
 a[8]=[[55,-13],[55,-16],[45,-27],[61,-31],[53,-41],[87,-41],[96,-50],[80,-58],[75,-63],[87,-71]];
 a[11]=[...a[11].slice(0,7),[36,-93],[22,-86],[20,-71],[19,-54],[12,-32]];
 a[12]=[[-58,-136],[-6,-141],[2,-131],[2,-97],[1,-77],[-5,-54],[-12,-34]];
 a[13]=[[-8,-121.5],[2,-121.5]];
 a[16]=[[86,5],[92,9],[93,16],[94,18]];
 a[20]=[[-82,-44],[-57,-44],[-54,-47]];
 a[22]=[[37,59],[82,59],[92,60],[96,69],[96,75]];
 a[23]=[[-57,-44],[-49,-37],[-46,-12.75]];
 a[25]=[[2,-121.5],[18,-110],[36,-93]];
 a[26]=[[1,-77],[12,-76],[20,-71],[31,-71],[41,-71]];
 a[27]=[[-12,-27],[-12,-34],[-5,-54],[6,-55],[19,-54],[30,-54],[30,-39],[12,-34],[12,-27]];
 a.push([[55,89],[59,89]],[[55,104],[55,89]],[[55,104],[43,104]],
 [[92,60],[97,48],[96,33],[93,20]],
 [[2,-97],[22,-86]],[[12,-34],[6,-55],[6,-64],[12,-76]]);
 a[11]=a[11].slice(0,6).concat([[39,-107],[36,-111],[32,-116],[2,-121.5]]);
 // Keep the former lane index stable. Continue the southern bank to town.
 a[25]=[[22,-86],[20,-71],[19,-54],[12,-32]];
 a[8].splice(6,2,[96,-49],[82,-49]);
 a[9]=a[9].slice(1);
 a[10]=[[87,-41],[110,-34],[110,-5],[117,-5]];
 a.push([...streetsEast[4],...streetsEast[7]],[...streetsEast[6],...streetsEast[3].slice(1)],streetsEast[2],[[-73,77],...axes[0]],axes[1],streetsEast[0],streetsEast[1]);
 // Carry both sides of the square through the village / valley seam.
 const {west:w,east:e,north:n}=centralGrid;
 a[19]=[[-37,n],[w,n],[e,n],[30,n],...a[19].slice(5)];
 a[25]=[...a[25].slice(0,-1),[e,-54],[e,n]];
 a[12]=[...a[12].slice(0,-1),[w,-54]];
 a[27]=[[w,-27],[w,-54],[30,-54],[30,n]];
 a[33]=[[e,-27],[e,n]];
 a.push([[6,-54],[6,-64],[12,-76]],[[30,n],[36,n],[36,-27]]);
 return a;
}
export const paths=planned?surveyPaths():legacyPaths;
export const homes={
 'farm:village':[[-104,12],[-98,12],[-92,12],[-86,12],[-80,12],[-63.6,12,.18]],
 'mountain:village':[[43,-4],[49,-4],[59,6],[77,0,.32]],
 'beach:village':[[46,55],[52,55],[58,55],[64,55],[70,55],[76,55]],
 'lake:mountain':[[6,-88,-.18]],'beach:farm':[[43,100],[49,100]],'farm:mountain':[[-115.5,-18,.27]]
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
const coastPhase=z=>planned?24+66*smooth((z-30)/42):24;
export const shoreX=z=>111.3+Math.sin((z-coastPhase(z))*.19)*1.05+Math.cos((z-coastPhase(z))*.36)*.42+32*smooth((8-z)/35)-19*smooth(planned?(z-105)/23:(z-97)/29);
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
 for(const [u,v,w,d] of [[...hall,6,5],[...police,6,5],[...garden,7,4],[-16,100,7,3]]){const edge=Math.max(Math.abs(x-u)-w,Math.abs(z-v)-d);if(edge<3)y*=smooth(edge/3)}
 y=cutBank(y,x,z,ground);
 if(planned){
  // Keep the existing bridge shoulders; ease the last slope into the new streets.
  const d=eastGap(x,z);
  if(d<10)y+=(grade(z)-y)*(1-smooth(d/10))*smooth((89-x)/7);
 }
 // A praça da polícia fica no patamar externo da serra, antes da ponte.
 if(planned){
  const edge=Math.max(Math.abs(x-police[0])-4.6,Math.abs(z-police[1]-1)-4.2);
  y+=(policeLevel-y)*(1-smooth(edge/6))*smooth((42-x)/5);
 }
 return y
}
// Nivelar cada fileira de casas e a calçada como uma única superfície.
// Índice por faixa de Z para evitar percorrer todos os lotes por vértice.
const terraces=new Map();
for(const rowLots of Object.values(planned?remaining:homes)){
 const lots=rowLots.filter(Boolean);
 for(const z of new Set(lots.map(p=>p[1]))){
  const row=lots.filter(p=>p[1]===z).map(p=>p[0]);
  const h=row.reduce((sum,x)=>sum+valleyBase(x,z),0)/row.length;
  for(let i=Math.floor(z)-5;i<=z+7;i++){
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
    y+=(h-y)*smooth((4.05-d)/1.37)*smooth((4.25-Math.abs(z-crossing))/1.34)
   }
   if(ground){
    const depth=Math.min(y-.84,riverStage(z)-.46);
    y+=(depth-y)*smooth((2.53-d)/1.08);
   }
   if(!ground&&!water&&crossing!=null&&Math.abs(z-crossing)<=2.91)
    y+=(planned?(crossing===-12.75?0:.24):.40)*smooth((3.24-Math.abs(x-brookX(crossing)))/2.2);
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
 const coast=delta(x)*smooth((z-118)/9);
 let final=ridge(y*smooth((sea-1)/12)-.63*smooth((.2-sea)/1.65),x,z,ground)+coast;
 if(ground&&z>115&&z<131&&Math.abs(x-forkX(z))<2.55)
  final=Math.min(final,riverStage(z)-.55+2.9*smooth((Math.abs(x-forkX(z))-1.48)/1.07));
 if(planned){
  const t=smooth(Math.min(x+88,-48-x,z-77,114-z)/3);
  final+=(.05-final)*t*t*(3-2*t);
 }
 if(planned&&!(ground&&z>=-47&&z< -25&&Math.abs(x-brookX(z))<2.25))final=sculpt(final,x,z,ground,distance("lake",x,z));
 // The switchback stream shapes the bed, not the already built deck.
 if(!ground&&Math.abs(z+41)<2.91&&Math.abs(x-70)<6.81)return 4.8;
 // Match both ends of short approaches. Cap the blend at neighbouring
 // districts so the shelf cannot raise the farm, town or the stream bed.
 if(planned&&x< -30&&z<27){
  const stud=distance('haras',x,z);
  if(stud<22){
   const gap=Math.min(22,stud+distance('lake',x,z),stud+distance('farm',x,z),
    stud+distance('village',x,z),stud+Math.max(0,-37-x));
   const d=Math.abs(x-brookX(z));
   // No shelf across the river bed, even under the western bridge.
   const clear=ground&&z>=-47?smooth((d-1.56)/1.02):1;
   const t=clamp(stud/gap);
   // A long constant grade with eased ends on the western timber span.
   const ramp=smooth((z+21)/4)*smooth((-6-z)/4)*smooth((x+54)/4);
   final+=(studLevel-final)*(1-smooth(t)+.47*ramp*(smooth(t)-t))*clear;
  }
 }
 // Blend the upper mine approach before the tight bend. Do not touch
 // the switchback footpath, stream, or the mine platform.
 if(planned&&x>101&&x<115&&z<-86&&z>-111){
  const weight=smooth((x-101)/4)*smooth((115-x)/4)*smooth((-z-86)/6)*smooth((z+111)/6);
  const aim=8.6+7.6*smooth((-z-85)/23);
  final+=(aim-final)*weight;
 }
 // Join the residual shoulders to district-local lawns after every cut.
 // The river walls, spillways and the cliff below the cape retain their beds.
 if(planned){
  if(x>=-41&&x<6&&z>=-56&&z<=-21){
   const u=smooth((x+41)/3)*smooth((6-x)/14)*smooth((z+56)/9);
   const road=townRise(z);
   final+=(road-final)*u*smooth((-21-z)/2);
  }
  if(x>=-42&&x<=40&&z>=-35&&z<48){
   const d=distance('village',x,z);
   const edge=Math.min(4,Math.max(.5,-37-brookX(z)-3.43));
   const width=edge+(7-edge)*smooth((-21-z)/2);
   const shoulder=smooth((-21-z)/2);
   if(d<width)final+=((z< -27?townRise(z):grade(z))-final)*(1-smooth((d-shoulder)/(width-shoulder)));
  }
  // Continue the same cross-section through the district boundary.
  if(x> -62&&x<=-37&&z> -37&&z<22){
   const dry=ground?smooth((Math.abs(x-brookX(z))-1.56)/1.02):1;
   final+=(studLevel-westDrop(x)-final)*westBlend(z)*smooth((x+62)/6)*dry*
    (1-smooth((x+40)/1.2)*smooth((-17-z)/5));
  }
  if(z>=-47&&z<=-42&&x>=-105&&x<=-48){
   const t=run((-42-z)/5,.18);
   final+=(studLevel+(poolLevel-studLevel)*t-final)*smooth((-48-x)/4)*smooth((x+105)/5);
  }
  // Timber spans over the southern brook: carry a single profile through
  // the approaches and deck. Leave the bed and water shader untouched.
  if(x>=-57&&x<=-37&&!water&&(Math.abs(z-36)<6||Math.abs(z-81)<6)){
   const south=z>60,axis=south?81:36,dx=x-brookX(axis);
   const a=south?.05:-.68*smooth((x+55)/5);
   const span=a+(-.46-a)*smooth((dx+7)/6)+(grade(z)+.46)*smooth((dx-1)/4.9);
   const dry=ground?smooth((Math.abs(x-brookX(z))-1.55)/1.03):1;
   const end=smooth((dx+13)/2)*smooth((6-Math.abs(z-axis))/3.09);
   final+=(span-final)*dry*end;
  }
  // Begin climbing before the truss abutment, south of the police
  // station. The last metre on either side is outside the canyon cut.
  if(x>29&&x<=44&&z> -76&&z< -53){
   // Preserve the police forecourt north of the junction. Share the
   // climb with the diagonal approach from town on its southern side.
   const north=smooth((z+73.5+2.5*smooth((x-36.6)/5))/1.5);
   const south=smooth((z+71)/3);
   const corridor=smooth((44-x-(z+71)*.297)/1.85)*smooth((-53-z)/3);
   const grade=6+3*run((x-30)/14,.12)*run((-54-z)/15,.14);
   final+=(grade-final)*smooth(x-29)*north*(1-south+south*corridor);
  }
  if(x>=58&&x<=60&&Math.abs(z+71)<4){
   final+=(9-.5*run((x-58)/2,.066)-final)*smooth((4-Math.abs(z+71))/1.6);
  }
  // Two short mountain approaches, outside the water and switchbacks.
  if(x>64&&x<=81&&Math.abs(z+119)<5){
   const ramp=15.42+2.68*run((x-68)/13,.17);
   final+=(ramp-final)*smooth((x-64)/4)*smooth((5-Math.abs(z+119))/2.5);
  }
  if(x>=84&&x<99&&Math.abs(z+41)<5){
   const ramp=4.8+2.24*run((x-85)/10,.14);
   final+=(ramp-final)*smooth((99-x)/4)*smooth((5-Math.abs(z+41))/2.5);
  }
  if(z>67&&z<83&&x>51&&x<=110){
   final*=smooth(distance('beach',x,z)/8);
  }
  if(z>-76&&z< -66&&x>73&&x<100){
   final+=(8.5-final)*smooth((x-73)/4)*smooth((100-x)/6)*(1-smooth(Math.abs(z+71)/5));
  }
 }
 return planned?pathHeight(final,x,z):final
}
export const seaDeck=(x,z)=>x>=103.8&&x<=118.2&&z>=45&&z<=50.5;
// O vão sob o tabuleiro não é chão. O raio acompanha cada roda e cada pé.
// The thin sand shelf under the exposed east face has no safe exit.
// Follow the actual contour, including the rounded end above the estuary.
export const picoLip=z=>shoreX(z)-13.7+4.6*smooth((z+119)/6)*smooth((-z-74)/6);
export function picoDrop(x,z,r=0){
 return planned&&x>120&&z< -27+r&&x>picoLip(z)-r;
}
export function outsideWalkable(x,z,r=.23,mounted=false){
 if(planned&&!clearReach(x,z,r))return false;
 const [,,left,right,top,bottom]=districts.valleyTrail;
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<left+r||x>right-r||z<top+r||z>bottom-r)return false;
 const spur=planned&&cut(x,z);
 if(spur&&closed(spur,r,mounted))return false;
 const walking=spur&&!mounted&&footway(spur,r);
 if((!walking&&picoDrop(x,z,r))||blockedSlope(x,z,r,mounted)||wetBank(x,z,r))return false;
 if((x>shoreX(z)-.22-r||z>shoreZ(x)-.22-r)&&!seaDeck(x,z))return false;
 if(mounted&&Math.abs(x-87)<1.65+r&&z>=-22&&z<-12+r)return false;
 if(!mounted&&ramp(x,z))return true;
 return ravine(x,z)>=6.45+r||Math.abs(z+41)+r<=2.71||archDistance(x,z)+r<=(Math.abs(z+71)<4?3.18:2.90);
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
// One open reach from the end of the three spillways through the western crossings.
export const reaches=[[mouth[1],130]];
export function brookX(z){
 if(z<=-21)return mouth[0]+1.3*smooth((z+47)/26);
 if(z< -10)return -41.7;
 if(z<24)return -41.7-4.1*smooth((z+10)/23)+.8*smooth((z-13)/11);
 return -45+2.1*Math.sin((z-24)/7)
}
export const forkX=brookX;
const bankDistance=(x,z)=>Math.abs(x-brookX(z));
export const bridges=[-12.75,36,81,114.5];
// The physics datum omits the tile recess and the wearing course of
// the wooden planks. Blend their actual contact planes across the aprons.
export function tyreSurface(x,z){
 if(!planned)return 0;
 if(x>=-41&&x<=-32&&z>=-47&&z<=-27){
  return -.048*smooth((x+41)/2)*smooth((-32-x)/4)*smooth((z+47)/3)*smooth((-27-z)/3);
 }
 if(x>=-50&&x<=-37&&Math.abs(z+12.75)<3.5){
  const deck=smooth((4.3-Math.abs(x-brookX(-12.75)))/1.25);
  const land=smooth((x+50)/2)*smooth((-37-x)/2);
  return (.021*deck-.048*(1-deck)*land)*smooth((3.5-Math.abs(z+12.75))/.8);
 }
 return 0;
}
export const overBrook=z=>bridges.some(v=>Math.abs(z-v)<=3.55);
export function wetBank(x,z,r=.23){
 if(x< -52||x> -22||!reaches.some(([a,b])=>z>=a&&z<=b))return false;
 return bankDistance(x,z)<1.43+r&&!bridges.some(v=>Math.abs(z-v)+r<=2.71)
}
