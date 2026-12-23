import {processProduct} from './rural-economy.js?v=0.61.11';
import {stash} from './simulation.js?v=0.60.18';
import {useChickenSilo} from './animal-care.js?v=0.61.11';

export const productInput=kind=>kind==='cheese'?'milk':kind==='mayo'?'egg':null;
export function heldArtId(id){return typeof id==='string'?id.replace(/^(mayo|cheese):quality:[12]$/,'$1'):id}
export function stationDistance(point,x,z){
 const c=point.reachCollider,dx=x-point.x,dz=z-point.z;
 if(!c)return Math.hypot(dx,dz);
 const a=c.angle||0,cs=Math.cos(a),sn=Math.sin(a);
 return Math.hypot(Math.max(0,Math.abs(dx*cs-dz*sn)-c.w/2),Math.max(0,Math.abs(dx*sn+dz*cs)-c.d/2));
}
export function stationAction(state,point){
 if(point?.type==='productMachine'){
  if(state.held&&state.held!==productInput(point.data.kind))return null;
  return {label:point.data.kind==='cheese'?'Colocar leite':'Colocar ovo',run:()=>processProduct(state,point.data.kind)};
 }
 if(point?.type==='chickenSilo'&&!state.held)return {label:'Pegar ração',run:()=>useChickenSilo(state)};
 return null;
}
export function useStation(state,point){
 const action=stationAction(state,point);
 return action?action.run():state.held?stash(state):{changed:false,message:'Aproxime-se do equipamento.'};
}
