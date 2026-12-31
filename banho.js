import {createAvatarRig,installTonFarmer} from './farmer-ton/rig.js?v=0.61.0';
import {serraHeight} from './serra.js';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function bathPose(seconds){
 const approach=ease(seconds/.9),leave=ease((seconds-5.9)/.9);
 return {amount:approach-leave,eyes:seconds>=.9&&seconds<5.9?1:0,done:seconds>=6.8};
}
// Keep the dressed player, inventory and network position on the dry bank.
export function bathingVisual(scene){
 let rig;
 async function prepare(profile){
  const look={...profile,modularAvatar:null,outfit:'summer',hat:'none',accessory:'none',
   shirtColor:'#11a8ae',clothesColor:'#174479',shirtColorCustom:true,clothesColorCustom:true};
  if(!rig){
   rig=installTonFarmer(createAvatarRig(scene),null,look);
   rig.farmer.visible=false;rig.farmer.name='banho-na-serra';
   if(!await rig.avatarReady)return false;
  }else if(!await rig.setAppearance(look))return false;
  rig.farmer.traverse(o=>{
   const n=o.name.normalize('NFD').replace(/[^A-Za-z]/g,'').toLowerCase();
   if(/acessoriosdeviagem|golafecho|punhosepespontos|cosecinto/.test(n))o.visible=false;
   if(!o.isMesh||o.userData.swimFabric)return;
   let part=n;
   for(let parent=o.parent;parent;parent=parent.parent)part+=parent.name.toLowerCase();
   if(/camisa|bermuda/.test(part)){
    const top=part.includes('camisa');
    const fabric=m=>{
     const copy=m.clone();copy.map=null;copy.color.set(top?'#19bfc8':'#134576');return copy;
    };
    o.material=Array.isArray(o.material)?o.material.map(fabric):fabric(o.material);
    o.userData.swimFabric=true;
   }
  });
  return true;
 }
 function show(p,pose,t,dt){
  const a=pose.amount,x=p.x+(-6-p.x)*a,z=p.z+(-11.21-p.z)*a;
  rig.farmer.visible=true;
  rig.farmer.position.set(x,serraHeight(x,z)*(1-a)+2.54*a,z);
  rig.farmer.rotation.y=.34;
  const breath=Math.sin(2.7*t),relax=Math.sin(1.35*t);
  rig.head.rotation.x=(-.23+.036*breath)*a;
  rig.head.rotation.z=.045*a*relax;
  rig.body.rotation.x=(-.055+.019*breath)*a;
  for(let i=0;i<2;i++){
   rig.arms[i].rotation.set((-.24+.055*relax)*a,0,(i?1:-1)*(.14+(.32+.045*breath)*a));
   rig.legs[i].rotation.x=(i?1:-1)*.32*Math.sin(12*t)*(1-a);
  }
  rig.syncTonPose(false,null,{time:t,dt,closedEyes:pose.eyes,motion:0});
  return rig.farmer.position;
 }
 return {prepare,show,hide(){if(rig)rig.farmer.visible=false}};
}
