import {plan} from './plan7-source.js';
export const surveyActive=globalThis.document?.documentElement?.dataset?.survey==='7'||new URLSearchParams(globalThis.location?.search).has('planta7');
const drawn=new Map(plan.records.map(r=>[r.chave,r.xz]));
// Fit whole districts to the approved footprint, keeping their internal metres.
const fit=(id,sx,sz,dx=0,dz=0)=>{
 const [x,z]=drawn.get(id);
 return [Math.round(x*sx+dx),Math.round(z*sz+dz)];
};
export const farmSite=fit('farm',1.41,1.88),studSite=fit('haras',1.2,.85);
export const capeSite=fit('lighthouse',1.91,1.5);
export const ridgeSite=fit('mine',1.36,1.6);
export const capeZ=surveyActive?capeSite[1]-Math.round(drawn.get('beach')[1]*1.4):-9;
// Drawn V7 anchors, metres after fitting to the playable tile footprints.
const anchors={"lake": [-48.37, -58.79], "dam": [-45.91, -46.67], "townHall": [0.64, -54.66], "police": [17.53, -49.93], "papaII": [3.61, -38.03], "village": [0.0, 0.0], "chapel": [-1.18, -13.57], "saoBenedito": [-13.03, 64.4], "haras": [-62.48, -21.19], "mountain": [57.61, -27.38], "lighthouse": [63.4, 10], "farm": [-60.24, 27.11]};
export function site(id){
 const [x,z]=surveyActive?drawn.get(id):anchors[id];
 return [Math.round(x*1.2),Math.round(z*1.2)];
}
// The outlet at local (15,51) sets the west bank. Keep whole tiles rigid.
export const lakeOrigin=[site('lake')[0],-98];
const shop=fit('carpenter',1.8,1.78);
export const workshop=surveyActive?[shop[0]-lakeOrigin[0],shop[1]-lakeOrigin[1]]:[-31,-26];
export const workshopDoor=[workshop[0],workshop[1]+3.8];
export const mouth=[lakeOrigin[0]+15,lakeOrigin[1]+51];
export const coastOrigin=surveyActive?fit('beach',1.984,1.4):[110,24];
export const hall=surveyActive?fit('townHall',1.8,1.52,8):site('townHall'),police=surveyActive?fit('police',1.8,1.56):site('police'),garden=surveyActive?fit('papaII',1.8,1.6):site('papaII');

export const policeLevel=surveyActive?6:0;
