// Local mattress space. +Z is the footboard. Angles are independent of the
// bed's position in the furniture editor. The rig pivots below the feet.
const PI=Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const BX=-3.7,BZ=-2.17;
export function bedPose(stage,progress,start={x:-2.05,z:-.4}){
 const wake=stage==='wake', t=stage==='asleep'?1:clamp(progress);
 // Reuse the same contact poses on the way out. Give the feet time to
 // clear the hem before swinging them across the edge of the mattress.
 const u=wake?1-t:t;
 const side=start.side??(start.x<BX-.55?-1:1);
 const standX=side*1.48, standZ=.13, seatX=side*.935;
 const approach=smooth(0,.19,u), turn=smooth(.125,.23,u);
 const push=smooth(.205,.322,u), sit=smooth(.226,.342,u);
 const hop=Math.sin(PI*push), anticipation=Math.sin(PI*smooth(.156,.235,u));
 const swivel=smooth(.362,.585,u), scoot=smooth(.367,.575,u);
 const leanBack=smooth(.494,.742,u), cushion=Math.sin(PI*smooth(.697,.775,u));
 const lift=Math.sin(PI*smooth(.35,.658,u));
 const seated=sit*(1-leanBack), lean=.23*anticipation+.105*hop-.12*seated-.23*lift-1.275*leanBack-.025*cushion;

 const originX=start.x-BX, originZ=start.z-BZ;
 // Round the footboard when starting from the rug instead of taking
 // a diagonal shortcut through the bottom corner of the bed.
 const around=originZ>1.65&&side*originX<1.36;
 const ax=around?smooth(0,.49,approach):approach;
 const az=around?smooth(.38,1,approach):approach;
 const dist=Math.hypot(standX-originX,standZ-originZ);
 const walk=clamp(dist*2)*Math.sin(approach*PI*(around?9:5))*Math.sin(PI*approach);
 const walkAngle=around?side*PI/2*(1+smooth(.36,.55,approach)):Math.atan2(standX-originX,standZ-originZ);
 const heading=dist<.18?side*PI/2:walkAngle;
 const enterAngle=(start.angle||0)+wrap(heading-(start.angle||0))*smooth(0,.06,u);
 const yaw=enterAngle+wrap(side*PI/2-enterAngle)*turn-side*PI/2*swivel;
 // Pin the pelvis instead of tipping the character about its soles.
 const px=mix(mix(mix(originX,standX,ax),seatX,sit),0,scoot);
 const pz=mix(mix(originZ,standZ,az),-.286,scoot);
 const py=.05+.539*.82+.04*Math.abs(walk)-.049*anticipation+.484*push+.077*hop-.026*seated+.026*lift-.022*cushion-.027*leanBack;
 const shift=.82*(.539*Math.sin(lean)+.037*(Math.cos(lean)-1));
 const limbs=[];
 for(const dir of [-1,1]){
  const lead=dir*side===-1;
  const offset=lead?0:.039;
  const raise=smooth(.321+offset,.435+offset,u);
  const extend=smooth(.462+offset,.631+offset,u);
  const legArc=raise*(1-smooth(.516+offset,.708+offset,u));
  const kick=Math.sin(PI*smooth(.377+offset,.623+offset,u));
  const hip=-1.47*sit-.61*legArc-.12*kick-lean+.275*leanBack;
  const knee=.07+.45*anticipation+1.29*sit*(1-extend)+.11*legArc+.255*leanBack;
  const brace=Math.sin(PI*smooth(.216,.604,u));
  limbs.push({
   hip:hip+dir*.51*walk,knee:knee+.48*Math.max(dir*walk,0),
   ankle:-.08-.29*kick+.18*leanBack,spread:dir*(.075*seated+.135*kick+.034*leanBack),
   arm:-.10-dir*.35*walk-.55*anticipation+.52*brace-(lead?.66:.1)*lift-.25*leanBack,
   out:dir*(.022+.23*brace+.055*seated-.08*leanBack)
  });
 }
 const cover=smooth(.758,.98,u),ready=1-smooth(.014,.185,u);
 return {
  x:BX+px-Math.sin(yaw)*shift,z:BZ+pz-Math.cos(yaw)*shift,
  y:py-.82*(.539*Math.cos(lean)-.037*Math.sin(lean)),
  contact:push,px,pz,lie:leanBack,yaw,lean,limbs,neck:.15*seated+.19*lift+.055*leanBack-.055*cushion,
  glance:-side*(.27*lift+.055*leanBack),
  cover:ready+cover,drape:smooth(.71,.755,u),settle:smooth(.88,1,u),
  press:smooth(.656,.742,u)+.12*cushion,eyes:smooth(.675,.781,u),focus:smooth(0,.294,u)
 };
}
