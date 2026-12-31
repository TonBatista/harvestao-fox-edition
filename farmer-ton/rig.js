import humano from '../humano.js';
import {frame,legs as stridePose} from '../ciclos626.js';
import {createPlayerPilot} from '../revisao/player-pilot.js';
import {poseSaddleLeg} from './rider-saddle-pose.js?v=1';
import * as T from '../three.module.js';
import {installAtelier} from './atelier.js?v=0610-sono1';
import {normalizeWardrobe} from '../profile-rules.js?v=0609';
import {REST} from './weights.js?v=3';
import {createAvatarMotion,applyHairMotion,HAIR_BONE_REST,oppositeArmPhase} from './avatar-motion.js?v=0606';
import {makeFootPlacement} from './foot-plant.js?v=06017';
export {REST};
export function createAvatarRig(scene){
 const farmer=new T.Group(),body=new T.Group(),head=new T.Group(),scarf=new T.Group(),tail=new T.Group(),eyes=[];
 farmer.name='farmer';farmer.scale.setScalar(.82);farmer.add(body);body.add(head,scarf,tail);scene.add(farmer);
 const arms=[],legs=[],knees=[],feet=[];
 for(const dir of [-1,1]){
  const arm=new T.Group(),leg=new T.Group(),knee=new T.Group(),foot=new T.Group();
  arm.position.set(dir*.287,.914,0);leg.position.set(dir*.155,.49,0);
  knee.position.y=-.22;foot.position.y=-.21;body.add(arm,leg);leg.add(knee);knee.add(foot);
  arms.push(arm);legs.push(leg);knees.push(knee);feet.push(foot);
 }
 return {farmer,body,head,eyes,scarf,tail,arms,legs,knees,feet};
}
export function installTonFarmer(legacy,_data,initialProfile={},onVisualChange=()=>{}){
 const group=new T.Group();group.name='fox-avatar-rig';
 legacy.farmer.traverse(o=>{if(o.isMesh)o.visible=false});
 legacy.farmer.userData.tonModelActive=true;
 legacy.body.add(group);
 const make=(name,parent,x=0,y=0,z=0)=>{const o=new T.Bone();o.name=name;o.position.set(x,y,z);parent.add(o);return o};
 const root=make('Pelve e tronco',group),h=make('Cabeça',root,...REST.head),arms=[],shoulderSupports=[],elbows=[],elbowSupports=[],hands=[],fingers=[],thumbs=[],legs=[],knees=[],kneeSupports=[],feet=[];
 for(const dir of [-1,1]){
  const a=make('Braço '+dir,root,REST.shoulder[0]*dir,REST.shoulder[1],REST.shoulder[2]);
  const local=[(REST.elbow[0]-REST.shoulder[0])*dir,REST.elbow[1]-REST.shoulder[1],REST.elbow[2]-REST.shoulder[2]];
  arms.push(a);shoulderSupports.push(make('Apoio do ombro '+dir,root,REST.shoulder[0]*dir,REST.shoulder[1],REST.shoulder[2]));elbows.push(make('Antebraço '+dir,a,...local));elbowSupports.push(make('Apoio do cotovelo '+dir,a,...local));
  hands.push(make('Mão '+dir,elbows.at(-1),(REST.grip[0]-REST.elbow[0])*dir,REST.grip[1]-REST.elbow[1],REST.grip[2]-REST.elbow[2]));
  const attachDigit=(name,pivot)=>make(name+' '+dir,hands.at(-1),(pivot[0]-REST.grip[0])*dir,pivot[1]-REST.grip[1],pivot[2]-REST.grip[2]);
  fingers.push(attachDigit('Quatro dedos',REST.fingerPivot));thumbs.push(attachDigit('Polegar',REST.thumbPivot));
 }
 for(const dir of [-1,1]){
  const hip=make('Quadril '+dir,root,REST.hip[0]*dir,REST.hip[1],REST.hip[2]);
  const knee=make('Joelho '+dir,hip,dir*.001,-REST.thigh,REST.kneeShift),foot=make('Pé '+dir,knee,dir*.003,-REST.shin,REST.ankleShift);legs.push(hip);knees.push(knee);feet.push(foot);kneeSupports.push(make('Apoio do joelho '+dir,hip,dir*.001,-REST.thigh,REST.kneeShift));
 }
 const hairBones=[];
 for(const joint of HAIR_BONE_REST){
  const rest=joint.parent===1?REST.head:HAIR_BONE_REST[joint.parent-24].position;
  const parent=joint.parent===1?h:hairBones[joint.parent-24];
  hairBones.push(make(joint.name,parent,joint.position[0]-rest[0],joint.position[1]-rest[1],joint.position[2]-rest[2]));
 }
 const skeleton=new T.Skeleton([root,h,...arms,legs[0],knees[0],feet[0],legs[1],knees[1],feet[1],...elbows,...kneeSupports,...elbowSupports,...shoulderSupports,...hands,...fingers,...thumbs,...hairBones]);
 group.updateWorldMatrix(true,true);
 const curves=skeleton.bones.filter(b=>humano[b.name]).map(b=>[b,humano[b.name]]);
 const qa=new T.Quaternion(),qb=qa.clone(),qc=qa.clone();
 const atelier=installAtelier(group,skeleton,onVisualChange);
 const pilot=createPlayerPilot({body:legacy.body,legacyRig:group,skeleton,onVisualChange});
 function setAppearance(profile={}){
   const look={...profile,...normalizeWardrobe(profile)};
   legacy.farmer.userData.avatar=look;
   return pilot.set(profile.modularAvatar).then(active=>active||atelier.set(look,true));
 }
 const grip=new T.Vector3(),anim=createAvatarMotion(),plant=makeFootPlacement(group,legs,knees,kneeSupports,feet);
 const reachGoal=new T.Vector3(),reachAxis=new T.Vector3(),reachBend=new T.Vector3(),reachKnee=new T.Vector3(),reachUpper=new T.Vector3(),reachLower=new T.Vector3();
 const reachShoulder=new T.Quaternion(),reachElbow=new T.Quaternion(),reachInverse=new T.Quaternion();
 const reachRefA=elbows[1].position.clone(),reachRefB=hands[1].position.clone();
 const reachLenA=reachRefA.length(),reachLenB=reachRefB.length();
 reachRefA.normalize();reachRefB.normalize();
 const palmGoal=new T.Vector3(),palmError=new T.Vector3();
 const leftA=elbows[0].position.clone().normalize(),leftB=hands[0].position.clone().normalize();
 function applyReach({goal,weight},i=1){
  if(!goal||weight<.001)return;
  reachGoal.copy(goal);root.worldToLocal(reachGoal);
  reachAxis.subVectors(reachGoal,arms[i].position);
  const length=reachAxis.length();
  if(length<.02||!Number.isFinite(length))return;
  reachAxis.divideScalar(length);
  const distance=T.MathUtils.clamp(length,Math.abs(reachLenA-reachLenB)+.016,reachLenA+reachLenB-.009);
  const axial=(distance*distance+reachLenA*reachLenA-reachLenB*reachLenB)/(2*distance);
  reachBend.set(i?.74:-.74,-.85,-.25).addScaledVector(reachAxis,-reachBend.dot(reachAxis)).normalize();
  reachKnee.copy(reachAxis).multiplyScalar(axial).addScaledVector(reachBend,Math.sqrt(Math.max(0,reachLenA*reachLenA-axial*axial)));
  reachUpper.copy(reachKnee).normalize();
  reachShoulder.setFromUnitVectors(i?reachRefA:leftA,reachUpper);
  reachLower.copy(reachAxis).multiplyScalar(distance).sub(reachKnee).normalize().applyQuaternion(reachInverse.copy(reachShoulder).invert());
  reachElbow.setFromUnitVectors(i?reachRefB:leftB,reachLower);
  arms[i].quaternion.slerp(reachShoulder,weight);
  elbows[i].quaternion.slerp(reachElbow,weight);
  shoulderSupports[i].quaternion.identity().slerp(arms[i].quaternion,.51);
  elbowSupports[i].quaternion.identity().slerp(elbows[i].quaternion,.50);
 }
 group.userData.footContacts=plant.contact;
 function syncTonPose(holding=false,tool=null,pose={}){
  const {time=0,motion=0,gait=0,seated=false,reins=false,carrying=false,action=0,harvest}=pose;
  if(tool)tool.position.set(0,0,0);
  const secondary=anim.update(pose);
  group.scale.set(secondary.scaleX,secondary.scaleY,secondary.scaleZ);
  group.position.x=secondary.hipSway;
  // Kept as lightweight inspection channels for the preview and QA.
  group.userData.motionChannels=secondary;
  applyHairMotion(hairBones,secondary);
  h.rotation.copy(legacy.head.rotation);
  h.rotation.x+=secondary.headPitch;h.rotation.z+=secondary.headRoll;
  for(let i=0;i<2;i++){
   const src=legacy.arms[i].rotation,dir=i===0?-1:1;
   const gesture=secondary.arm[i], free=(i===1&&holding)?.23:1;
   const flex=(i===1&&pose.social?pose.social.flex:0)+.11+Math.max(0,-src.x)*.20+Math.max(0,src.x)*.10+gesture.flex*free;
   const q=gesture.shoulder;
   arms[i].position.set(REST.shoulder[0]*dir+q.x*free,REST.shoulder[1]+q.y*free,REST.shoulder[2]+q.z*free);
   shoulderSupports[i].position.set(REST.shoulder[0]*dir+q.x*.51*free,REST.shoulder[1]+q.y*.51*free,REST.shoulder[2]+q.z*.51*free);
   arms[i].rotation.copy(src);
   arms[i].rotation.x+=(gesture.swing+gesture.flex*.35)*free+dir*secondary.armFollow*.22+flex*.12;
   arms[i].rotation.y+=gesture.yaw*free;
   arms[i].rotation.z+=gesture.roll*free-dir*(holding?.50:.47);
   shoulderSupports[i].rotation.set(arms[i].rotation.x*.51,arms[i].rotation.y*.51,arms[i].rotation.z*.51);
   elbows[i].rotation.set(-flex,gesture.yaw*free*.30,-dir*(holding?.085:.046)+gesture.roll*free*.20);elbowSupports[i].rotation.copy(elbows[i].rotation);elbowSupports[i].rotation.x*=.5;elbowSupports[i].rotation.z*=.5;
   const wristSwing=Math.sin(oppositeArmPhase(gait+i*Math.PI)-.56),rest=Math.sin(time*1.9+i*1.8)*(1-motion);
   hands[i].rotation.set(seated||reins?-.14+rest*.045:holding?-.07-action*.12+wristSwing*.07*motion:rest*.07+wristSwing*.23*motion,dir*(holding?.035:rest*.036+wristSwing*.092*motion),dir*(holding?.065:.07+wristSwing*.08*motion));
   // Curl inside the palm when gripping, and keep a slower independent,
   // offset finger cadence when resting or walking instead of just swinging the wrist.
   const fingerWave=Math.sin(oppositeArmPhase(gait+i*Math.PI)-.92),breath=Math.sin(time*1.62+i*1.20);
   const toolGrip=holding&&tool?.visible!==false;
   const curl=harvest&&i===1 ? .08+.57*harvest.curl : seated||reins||pose.wheel?.46+breath*.09:carrying?.52+breath*.055:toolGrip?(i===1?.70:.19)+action*(i===1?.09:.12)+breath*.045:.11+fingerWave*.25*motion+breath*.145*(1-motion);
   const oppose=harvest&&i===1 ? .03+.34*harvest.curl : seated||reins||pose.wheel?.24+breath*.055:carrying?.31+breath*.043:toolGrip?(i===1?.42:.14)+action*.075:curl*.46+breath*.075;
   fingers[i].rotation.set((holding?.040:.022)*curl,dir*curl*.065,-dir*curl);
   thumbs[i].rotation.set(-oppose*.25,-dir*oppose,dir*oppose*.80);
   legs[i].rotation.copy(legacy.legs[i].rotation);
   knees[i].rotation.copy(legacy.knees[i].rotation);
   feet[i].rotation.copy(legacy.feet[i].rotation);
   if(seated&&!pose.mounting){poseSaddleLeg(legs[i],knees[i],feet[i],dir);kneeSupports[i].quaternion.identity().slerp(knees[i].quaternion,.5);}
   else {kneeSupports[i].rotation.copy(knees[i].rotation);kneeSupports[i].rotation.x*=.5;}
  }
  root.quaternion.identity();
  if(!pose.suspended&&!pose.social&&!harvest&&!carrying&&!seated&&!reins&&!pose.wheel){
   const hoe=pose.hoe,phase=((gait/(2*Math.PI))%1+1.5)%1;
   const w=hoe!=null?Math.min(1,hoe*8,(1-hoe)*6):pose.acting?0:motion;
   for(const [bone,keys] of curves){
    if(w<=0||holding&&hoe==null&&/braço|ombro|cotovelo|Mão/i.test(bone.name))continue;
    if(hoe!=null)frame(qa,qb,keys,60,28,hoe,true);
    else stridePose(qa,qb,qc,keys,phase,pose.runBlend||0);
    bone.quaternion.slerp(qa,w);
   }
  }
  plant.update(pose);
   if(harvest){
    const pulse=Math.sin(18*time)*harvest.weight;
    if(pose.collection==='milk'||pose.collection==='wool'){
     palmGoal.copy(harvest.goal);
     if(pose.collection==='milk')palmGoal.y+=.036*pulse;
     else palmGoal.x+=.06*pulse;
     applyReach({...harvest,goal:palmGoal});
    }else applyReach(harvest);
   }
   if(pose.wheel)for(let i=0;i<2;i++){
    palmGoal.copy(pose.wheel[i]);
    applyReach({goal:palmGoal,weight:1},i);
    // Aim the palm rather than the wrist at the rim.
    if(pose.tractorGrip)for(let pass=0;pass<3;pass++){
     palmError.copy(pose.wheel[i]).sub(handGripWorld(i,grip));
     if(palmError.lengthSq()<1e-7)break;
     palmGoal.add(palmError);applyReach({goal:palmGoal,weight:1},i);
    }
   }
   if(group.visible)atelier.sync(secondary,pose.closedEyes);
   pilot.sync(secondary,seated||reins,carrying);
  if(tool?.visible&&tool.parent){
   hands[1].updateWorldMatrix(true,false);
   handGripWorld(1,grip);
   tool.parent.worldToLocal(grip);
   // Keep existing tool meshes and logic; align the legacy grip pivot to the
   // center of the gloved palm before the shaft rotates.
   tool.position.set(grip.x,grip.y+.35,grip.z-.075);
  }
 }
 const avatarReady=setAppearance(initialProfile);
 syncTonPose();
 // The reins emerge from the palm rather than the wrist pivot.
 function handGripWorld(i,target){
  const side=i===0?-1:1;
  return hands[i].localToWorld(target.set(side*.012,-.025,.023));
 }
 return {...legacy,setAppearance,syncTonPose,handGripWorld,avatarReady};
}
