// A successful hand harvest has a reach, a grasp, a pull, and a settle.
// Gameplay commits immediately; the visual crop changes hands at the grasp.
export const HARVEST_SECONDS=1.08;
export const HARVEST_GRASP=.47;
const smooth=(a,b,x)=>{
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
 return t*t*(3-2*t);
};
const profiles=Object.freeze({
 crop:{duration:HARVEST_SECONDS,fold:1,grasp:HARVEST_GRASP,height:.24,reach:1.41},
 egg:{duration:.96,fold:.66,grasp:.48,height:.32,reach:.92},
 milk:{duration:.94,fold:.41,grasp:.50,height:.71,reach:.80},
 wool:{duration:.92,fold:.29,grasp:.47,height:.83,reach:.82},
 forage:{duration:.88,fold:.87,grasp:.47,height:.14,reach:1.05},
 station:{duration:.86,fold:.27,grasp:.47,height:.84,reach:.81},
 hay:{duration:.96,fold:.38,grasp:.47,height:.76,reach:.86}
});
export const collectionProfile=kind=>profiles[kind]||profiles.crop;
export function collectionTarget(player,point,kind){
 const profile=collectionProfile(kind),source=point?.data?.pickup||point;
 const a=Number.isFinite(player.angle)?player.angle:0;
 let dx=(Number.isFinite(source?.x)?source.x:player.x+Math.sin(a)*.65)-player.x;
 let dz=(Number.isFinite(source?.z)?source.z:player.z+Math.cos(a)*.65)-player.z;
 const d=Math.hypot(dx,dz);
 if(d<.12){dx=Math.sin(a)*.60;dz=Math.cos(a)*.60}
 else if(d>profile.reach){dx*=profile.reach/d;dz*=profile.reach/d}
 return {x:player.x+dx,z:player.z+dz,height:Number.isFinite(source?.height)?source.height:profile.height};
}
export function harvestPose(phase,kind='crop'){
 const style=collectionProfile(kind);
 const p=Math.min(1,Math.max(0,phase));
 const fold=smooth(.03,.43,p)*(1-smooth(.51,.85,p));
 const aim=smooth(.12,.42,p)*(1-smooth(.54,.80,p));
 const pull=smooth(.49,.83,p);
 const spring=smooth(.58,.83,p)*(1-smooth(.83,1,p));
 const carry=smooth(.52,.91,p);
 const scaleY=1-(.024+.056*style.fold)*fold+(.012+.023*style.fold)*spring;
 return {
  grasped:p>=style.grasp,
  plant:Math.min(1,4*Math.max(fold,spring)),
  scaleY,scaleXZ:1/Math.sqrt(scaleY),
  pitch:(.68*fold-.055*spring)*style.fold,drop:(-.132*fold+.012*spring)*style.fold,reach:.105*fold*style.fold,
  head:(-.26*fold+.038*spring)*style.fold,
  reachWeight:aim,targetLift:pull,carry,
  curl:smooth(.40,.52,p),
 };
}
