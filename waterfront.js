// Coordenadas locais na represa. Cada escritura nova tem uma servidão
// perpendicular à água. As matrículas antigas não recebem área nova por inferência.
export const shores=Object.freeze({
 willow:{lot:[-35,1],edge:[-19,1],west:true},
 pine:{lot:[0,34],edge:[0,18.4]},
 sunrise:{lot:[34,34],edge:[34,18]}
});
export const pierCost={price:180,lumber:6};
export const offsets=[-1.24,0,1.24];
export function frontage(id){
 const a=shores[id];
 if(!a)return null;
 const [x,z]=a.edge;
 const point=(u,v)=>a.west?[x+v,z+u]:[x+u,z-v];
 const rect=(u,v,w,d)=>{
  const [x,z]=point(u,v);
  return {x,z,w:a.west?d:w,d:a.west?w:d,angle:0};
 };
 return {point,rect,gate:point(0,a.west?-4:-(a.lot[1]-13-z))};
}
export function platforms(id,p){
 if(!p?.waterfront||!p.house||!shores[id])return [];
 const {rect}=frontage(id);
 const parts=[rect(0,.15,5.2,3)];
 if(offsets.includes(p.pier))parts.push(rect(p.pier,2.55,1.94,3.7));
 return parts;
}
export function deckAt(state,x,z){
 const h=state.homesteads;
 if(!h)return 0;
 for(const id of h.owned){
  const a=shores[id],p=h.lots[id];
  if(!a||!p?.waterfront||!p.house||Math.abs(x-a.edge[0])>5||Math.abs(z-a.edge[1])>5)continue;
  for(const b of platforms(id,p))if(Math.abs(x-b.x)<=b.w/2&&Math.abs(z-b.z)<=b.d/2)return .26;
 }
 return 0;
}
export function placePier(s,side){
 const h=s.homesteads,p=h?.lots?.[h.selected];
 if(!p?.waterfront||!h.owned.includes(h.selected)||!shores[h.selected]||!p.house)
  return {changed:false,message:'Construa primeiro uma casa com varanda na margem.'};
 if(!offsets.includes(side)||side===p.pier)return {changed:false,message:'Escolha outro encaixe da varanda.'};
 const built=offsets.includes(p.pier);
 if(!built){
  if(!(s.money>=pierCost.price&&s.lumber>=pierCost.lumber))return {changed:false,message:'Faltam moedas ou madeira para o píer.'};
  s.money-=pierCost.price;s.lumber-=pierCost.lumber;
 }
 p.pier=side;
 return {changed:true,message:built?'Píer reposicionado.':'Píer construído na sua varanda.'};
}
