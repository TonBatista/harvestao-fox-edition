import {buildCoopHen} from './coop-hen-study.js?v=0.58.5';
import * as T from './three.module.js';
import {pastureModel} from './pasture-models.js?v=0.61.10';
import {LIVESTOCK as ANIMALS} from './animal-care.js?v=0.61.10';
import {part,mergeParts} from './wildlife-art.js?v=0.47';
import {migrateTransport,herdPose,propertyKey,updateAnimalWander,setHerdWalkability,bodyRadius} from './transport-rules.js?v=0.60.18';
function animalRig(a,i){
 if(a.species!=='chicken')return pastureModel(a.species,a.kind==='bull'?'bull':'');
 const root=new T.Group(),body=new T.Group();root.add(body);
 let henClock;
 const henModel=buildCoopHen({dynamic:body,animate(fn){henClock=fn}},0,0,i*2,a.id,{stationary:true});
 return {root,body,head:body,legs:[],henModel,henClock};
}
export function createTransportDisplay(state,area='farm',canWalk){
 let walkability=canWalk,barnResidents=new Set();if(canWalk)setHerdWalkability(state,canWalk);const root=new T.Group();root.name='walking-herd';const hay=new T.Group();part(hay,'oval','#b9a16a',0,.24,0,.48,.28,.33);part(hay,'cylinder','#827952',-.22,.27,0,.023,.59,.023);part(hay,'cylinder','#827952',.22,.27,0,.023,.59,.023);mergeParts(hay);hay.position.set(-9.5,0,1.2);root.add(hay);const interactions=[],photoSubjects=[],colliders=[],animals=ANIMALS.map((a,i)=>{const rig=animalRig(a,i);root.add(rig.root);photoSubjects.push({id:'pasture-'+a.id,speciesId:a.species,name:a.name,object:rig.root,offsetY:a.species==='chicken'?.55:.8});return{...a,...rig,i}});
 function update(dt=0,time=0,override){const current=override||(typeof area==='function'?area():area);root.visible=['farm','homestead','barn','coop'].includes(current);updateAnimalWander(state,dt,current,walkability);interactions.length=0;colliders.length=0;let outside=0;for(const a of animals){const p=herdPose(state,a.id,current);a.root.visible=root.visible&&p.visible&&!(['barn','coop'].includes(current)&&!state.herdRoutes?.[a.id]&&barnResidents.has(a.id));if(!a.root.visible)continue;const phase=p.phase??time*2.4+a.i,walking=p.walking;let x=p.x,z=p.z,angle=p.angle;const distance=Math.hypot(x-a.root.position.x,z-a.root.position.z);a.cow?.update(dt,walking,a.i,walking&&distance<.5?distance:undefined);if(!['barn','coop'].includes(current))outside++;colliders.push({x,z,r:bodyRadius(a.id),animalId:a.id});a.root.position.set(x,a.cow?.model&&['bull','sheep'].includes(a.kind||a.species)?0:walking?Math.abs(Math.sin(phase))* .028:Math.sin(time*1.8+a.i)*.006,z);const diff=Math.atan2(Math.sin(angle-a.root.rotation.y),Math.cos(angle-a.root.rotation.y));a.root.rotation.y+=diff*(dt>0?1-Math.exp(-dt*8):1);a.body.rotation.x=walking?Math.sin(phase*2)*.025:Math.sin(time*.8+a.i)*.012;if(a.henModel){a.henModel.userData.walkPhase=walking?phase:undefined;a.henClock?.(dt,time);}for(let j=0;j<a.legs.length;j++)a.legs[j].rotation.x=walking?Math.sin(phase+(j%2)*Math.PI+(j>1?Math.PI:0))*.42:0;if(!state.carryingHay||!['barn','coop'].includes(current)&&!walking)interactions.push({x,z,radius:a.species==='cow'?1.8:a.species==='sheep'?1.55:1.25,type:state.carryingHay||state.held==='chickenFeed'?'feed':'pet',label:a.name,data:{animalId:a.id,name:a.name}})}hay.visible=outside>0&&!['barn','coop'].includes(current);if(hay.visible)interactions.push({x:-9.5,z:1.2,radius:1.25,type:'hayRack',label:'Feno do pasto · pegar ou devolver uma porção',data:{name:'Feno do pasto'}})}
 migrateTransport(state);update();return{root,photoSubjects,interactions,colliders,update,setWalkability(fn){walkability=fn;setHerdWalkability(state,fn)},setBarnResidents(ids=[]){barnResidents=new Set(ids)}};
}
