// A successful hand harvest has a reach, a grasp, a pull, and a settle.
// Gameplay commits immediately; the visual crop changes hands at the grasp.
export const HARVEST_SECONDS=1.08;
export const HARVEST_GRASP=.47;
const smooth=(a,b,x)=>{
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
 return t*t*(3-2*t);
};
export function harvestPose(phase){
 const p=Math.min(1,Math.max(0,phase));
 const fold=smooth(.03,.43,p)*(1-smooth(.51,.85,p));
 const aim=smooth(.12,.42,p)*(1-smooth(.54,.80,p));
 const pull=smooth(.49,.83,p);
 const spring=smooth(.58,.83,p)*(1-smooth(.83,1,p));
 const carry=smooth(.52,.91,p);
 const scaleY=1-.080*fold+.035*spring;
 return {
  grasped:p>=HARVEST_GRASP,
  plant:Math.min(1,4*Math.max(fold,spring)),
  scaleY,scaleXZ:1/Math.sqrt(scaleY),
  pitch:.68*fold-.055*spring,drop:-.132*fold+.012*spring,reach:.105*fold,
  head:-.26*fold+.038*spring,
  reachWeight:aim,targetLift:pull,carry,
  curl:smooth(.40,.52,p),
 };
}
