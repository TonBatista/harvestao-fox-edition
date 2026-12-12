import {farmPoint} from './farm-customization.js?v=0.60.10';
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const nearBox=(player,x,z,angle,w,d,reach)=>{const dx=player.x-x,dz=player.z-z,c=Math.cos(angle),s=Math.sin(angle),lx=dx*c-dz*s,lz=dx*s+dz*c,ax=Math.max(0,Math.abs(lx)-w/2),az=Math.max(0,Math.abs(lz)-d/2);return ax*ax+az*az<=reach*reach};
/** Pure spatial access rules shared by the tractor button, barn sign and animal commands. */
export function vehicleAccess(state,area=state.region,{driving=false}={}){
 const s=state||{},d=s.tractor||{},selected=s.homesteads?.selected,inside=['barn','coop'].includes(area),farmArea=['farm','homestead','barn','coop'].includes(area),lot=inside?(s.buildingReturn?.area==='homestead'?s.buildingReturn.lotId:null):area==='homestead'?selected:null,property=lot?'homestead:'+lot:'farm',outside=lot?'homestead':'farm';
 const door=lot?{x:-7.5,z:-6.7}:farmPoint(s,area==='coop'?'coop':'barn',area==='coop'?-1.35:0,2.5);
 const player={x:finite(s.player?.x,Infinity),z:finite(s.player?.z,Infinity)},tractorArea=d.area||'farm',tractorLot=d.lotId,x=finite(d.x,11.6),z=finite(d.z,4.7),angle=finite(d.angle,Math.PI),attached=d.trailer===true,tractorHere=tractorArea===area&&(area!=='homestead'||tractorLot===selected);
 const cartArea=attached?tractorArea:d.trailerArea||'farm',cartLot=attached?tractorLot:d.trailerLot,cartX=finite(d.trailerX,attached?x-Math.sin(angle)*2.75:11.6),cartZ=finite(d.trailerZ,attached?z-Math.cos(angle)*2.75:7.8),cartAngle=finite(d.trailerAngle,attached?angle:Math.PI),trailerHere=cartArea===area&&(area!=='homestead'||cartLot===selected);
 const nearDriver=tractorHere&&(driving||Math.hypot(player.x-x,player.z-z)<=2.2),nearTrailer=trailerHere&&nearBox(player,cartX,cartZ,cartAngle,1.60,1.92,1.1),tractorAtProperty=tractorArea===outside&&(outside!=='homestead'||tractorLot===lot),cartAtProperty=cartArea===outside&&(outside!=='homestead'||cartLot===lot),tractorNearDoor=farmArea&&((tractorAtProperty&&Math.hypot(x-door.x,z-door.z)<=5.6)||(attached&&cartAtProperty&&Math.hypot(cartX-door.x,cartZ-door.z)<=5.6)),barnService=inside&&tractorNearDoor,canService=farmArea&&(inside?barnService:driving||nearDriver||nearTrailer);
 const reason=canService?'':!farmArea?'Leve o trator e a carretinha para a fazenda ou um terreno com celeiro.':inside?'Estacione o trator ou a carretinha acoplada perto do portão do celeiro.':'Aproxime-se do trator ou da carretinha para transportar um animal.';
 return{nearDriver,nearTrailer,barnService,canService,tractorHere,trailerHere,tractorNearDoor,property,reason};
}
