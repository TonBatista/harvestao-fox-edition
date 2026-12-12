import {colliderContains} from './scene-collisions.js?v=0.47';
import {overlaps} from './farm-customization.js?v=0.60.10';
export const LOT_OBJECTS=[
 {id:'house',name:'Casa de campo',w:4.7,d:3.8,default:{x:1,z:-10,angle:0}},
 {id:'barn',name:'Celeiro do lago',w:4,d:3.4,default:{x:-7.5,z:-9,angle:0}}
];
export function lotPose(lot,id){
 const def=LOT_OBJECTS.find(o=>o.id===id),p=lot?.layout?.[id];
 return p&&[p.x,p.z,p.angle].every(Number.isFinite)?p:def.default;
}
export function lotPoint(lot,id,dx,dz){
 const p=lotPose(lot,id),c=Math.cos(p.angle),s=Math.sin(p.angle);
 return {x:p.x+dx*c+dz*s,z:p.z-dx*s+dz*c};
}
export function lotFootprints(lot){return LOT_OBJECTS.filter(d=>lot?.[d.id]).map(d=>({...d,...lotPose(lot,d.id)}))}
export function validateLot(lot,map,debris){
 const preview={...lot,layout:map},boxes=lotFootprints(preview);
 const fixtures=[{x:1,z:11.5,w:3,d:2.5},{x:10,z:11,w:1.8,d:1.8},{x:8,z:-6.3,w:1.3,d:1.3},
  ...(lot.house?[{x:5.2,z:-6.3,w:2,d:1.5},{x:11.6,z:-.8,w:2,d:2}]:[])];
 const err=message=>({ok:false,message});
 for(const b of boxes){
  if(!map[b.id]||![b.x,b.z,b.angle].every(Number.isFinite))return err('Escolha uma posição válida.');
  const door=lotPoint(preview,b.id,b.id==='house'?-.5:0,b.d/2+1.25);
  const passage={x:door.x,z:door.z,w:1.2,d:1.3,angle:b.angle};
  for(const box of [b,passage]){
   const c=Math.abs(Math.cos(box.angle)),s=Math.abs(Math.sin(box.angle)),rx=(box.w*c+box.d*s)/2,rz=(box.w*s+box.d*c)/2;
   if(box.x-rx< -9.85||box.x+rx>12.75||box.z-rz< -12.75||box.z+rz>12.75)return err('Deixe a construção e a entrada dentro da cerca.');
   if([...fixtures,...boxes.filter(o=>o.id!==b.id)].some(o=>overlaps(box,o,.22)))return err('Deixe espaço entre a construção, a porta e os outros objetos.');
   if(lot.plots?.some(p=>p.crop&&colliderContains(box,-6+p.x*1.25,-3+p.z*1.25,.45)))return err('Colha a plantação antes de usar este lugar.');
   if(debris.some((p,i)=>!lot.cleared.includes(i)&&colliderContains(box,p.x,p.z,.20)))return err('Limpe o terreno antes de usar este lugar.');
  }
 }
 return {ok:true,message:'Posição livre. Pode salvar a organização.'};
}
