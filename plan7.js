import {lots} from './block7-data.js';
import {workshopDoor} from './survey7.js';
import {surveyActive,farmSite,studSite,ridgeSite,capeSite,hall,police,garden,lakeOrigin,coastOrigin,mouth} from './survey7.js';
import {plan} from './plan7-source.js';
// Staging entry selects the approved survey. Outside of this survey the phase 3 compatibility path is retained.
export const planned=surveyActive;
export const project=([x,z])=>[x*.77,z*(z<0?.72:1.16)];
export const records=new Map(plan.records.map(r=>[r.chave,r]));
export const roads=Object.fromEntries(Object.entries(plan.roads).map(([id,line])=>[id,line.map(project)]));
export const blocks=plan.blocks;
export const parcels={
 chapel:[0,-12.6],market:[-25.8,-18.6],clinic:[-25.5,-12.4],library:[-25.5,6.8],rosaHouse:[-26,17.6],
 inn:[24,-8],smithy:[75,-4],clothesShop:[24,17.6],artSchool:[70,44],
 agroShop:[-4,44],vetClinic:[23,52],mechanic:[-26,41],birdClub:[68,64],
 bakery:[-10,-3.1],iceCream:[9.7,4.4]
};
export const site=id=>parcels[id]||project(records.get(id).xz);
import {rowsOf} from './districts7.js';
export const homeSites=rowsOf(true);
export const foothills={...Object.fromEntries(Object.entries(lots).map(([id,p])=>[id,p.site])),...rowsOf(false)};
export const remaining={
 'farm:village':[null,null,null,null,foothills.helena,foothills.cecilia],
 'mountain:village':[foothills.aurora,foothills.ravi,foothills.celia,foothills.olivia],
 'beach:village':[foothills.emerson,foothills.bianca,foothills.monica,foothills.thomas,foothills.dandara,foothills.davi],
 'beach:farm':[foothills.antonio,foothills.bento]
};
export const bandstand=project(records.get('village:coreto').xz)[1];
export const anchors={chapel:[0,-22.2],library:[-19,-22.8],rosaHouse:[21.25,-22.5],market:[-24,-2.4],inn:[24,-1.95],clinic:[-23.2,9.9],smithy:[23.5,11]};
export const shift=id=>site(id).map((v,i)=>v-anchors[id][i]);
export function exitAt(id,spawn){
 if(anchors[id])return spawn.map((v,i)=>v+shift(id)[i]);
 if(parcels[id]){const [x,z]=site(id);return [x-.5,z+3.5]}
 return spawn;
}
export const east=[37,82,-13,70];
export const eastGap=(x,z)=>Math.hypot(Math.max(37-x,x-82,0),Math.max(-13-z,z-70,0));
export const insideTown=(x,z)=>x>=-37&&x<=37&&z>=-27&&z<=94||eastGap(x,z)===0;
export const spine=[];
function lane(name,points,walk=false){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],a=u-x,b=v-z;
  if(Math.max(x,u)<-37||Math.min(x,u)>82||Math.max(z,v)<-27||Math.min(z,v)>94||a*a+b*b<1e-8)continue;
  const foot=walk||name==='João Rodrigues'&&Math.abs((x+u)/2)<16.2;
  spine.push({name,x,z,u,v,a,b,foot,w:foot?1.05:1.72});
 }
}
// Survey grid. Offset cross streets meet at T junctions where the
// retained plots leave no room for a through street.
export const centralGrid={west:-17,east:15.45,north:-34,church:-21,south:28};
const {west:W,east:E,church:N,south:S}=centralGrid;
lane('Marginal',[[W,-27],[W,S]]);
lane('Marginal',[[-18.85,S],[-18.85,83]]);
lane('Albers',[[E,-27],[E,83]]);
lane('Serra',[[33.8,-16.7],[33.8,83]]);
for(const line of [
 [[-37,-23.6],[W,-23.6]],[[W,N],[E,N]],[[E,-16.7],[36,-16.7],[36,-27]]
])lane('Pedro Leite',line);
lane('João Rodrigues',[[-34.4,0],[W,0]]);
lane('João Rodrigues',[[E,10],[33.8,10]]);
lane('João Kock',[[-37,S],[E,S]]);
lane('João Kock',[[E,38.95],[33.8,38.95]]);
lane('Comércio',[[-37,59],[82,59]]);
lane('Praia',[[-34.8,83],[37,83]]);
lane('Passeio',[[0,-4],[0,S]],true);
for(const line of [
 [[-37,-12.75],[-34.4,-12.75],[-34.4,36],[-37,36]],
 [[-37,16.18],[-34.4,16.18]],
 [[-37,78],[-34.8,78]],[[-34.8,59],[-34.8,83]],
 [[0,94],[0,83]]
])lane('Ligação',line);
for(const line of [
 [[33.8,6.8],[78,6.8],[82,6.8],[82,5]],
 [[55,-13],[55,70]],
 [[33.8,17],[78,17]],
 [[55,28.5],[82,28.5]],
 [[78,6.8],[78,70],[55,70]]
])lane('Comércio da costa',line);
export function nearest(x,z,car=false){
 let d=Infinity,best=null;
 for(const s of spine){
  if(car&&s.foot)continue;
  const t=Math.min(1,Math.max(0,((x-s.x)*s.a+(z-s.z)*s.b)/(s.a*s.a+s.b*s.b)));
  const u=s.x+t*s.a,v=s.z+t*s.b,gap=Math.hypot(u-x,v-z)-s.w;
  if(gap<d){d=gap;best={x:u,z:v,d,s}}
 }
 return best;
}
import {townRise} from './east-spill.js';
export function grade(z){
 return townRise(Math.max(-27,z))-1.2*Math.max(0,Math.min(1,(z-31)/5));
}
// World coordinates, measured at the building or its exterior entrance.
// Local farm doors remain derived from the player's own layout at runtime.
const local=(origin,x,z)=>[origin[0]+x,origin[1]+z];
export const plant=[-17,16.5];
const landmarks={
 carpenter:local(lakeOrigin,...workshopDoor),
 house:local(farmSite,-3,-18.4),barn:local(farmSite,-13.5,-18),
 toolroom:local(farmSite,6,-18.7),coop:local(farmSite,-12.85,22.8),
 farm:farmSite,haras:studSite,mountain:ridgeSite,
 harasOffice:local(studSite,12.5,-7.9),mine:local(ridgeSite,.1,-8.2),
 fisherHouse:local(coastOrigin,-10,-1.3),capoeiraHall:local(coastOrigin,-31,-3.28),
 village:[0,0],lake:lakeOrigin,dam:[7,-104],eta:local(lakeOrigin,...plant),
 townHall:hall,police,papaII:garden,saoBenedito:[-16,100],dental:parcels.clinic,
 'village:coreto':[0,bandstand], 'residentHome:caio':local(lakeOrigin,-14.5,-15.2),
 'residentHome:tome':local(lakeOrigin,14,-15.5),'residentHome:familia':local(lakeOrigin,-6,-16.65),
 'homestead:willow':local(lakeOrigin,-33,1),'homestead:pine':local(lakeOrigin,-34,33),
 'homestead:sunrise':local(lakeOrigin,34,33),lighthouse:capeSite,
 lighthouseUpper:capeSite,beach:coastOrigin,valleyTrail:[131,-107]
};
export function table(){
 return plan.records.map(r=>{
  const id=r.chave,sub=id.split(':')[1];
  const town=homeSites[sub]||parcels[id]||(id==='village:coreto'?[0,bandstand]:null);
  const anchor=town||foothills[sub]?.slice(0,2)||landmarks[id];
  const access=town?nearest(anchor[0],anchor[1]+3):null;
  const binding=town?'village':foothills[sub]?'valleyTrail':'landmark';
  return {...r,target:project(r.xz),anchor,binding,link:access&&[access.x,access.z],road:access?.s.name};
 });
}
