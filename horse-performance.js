const tau=2*Math.PI;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const curve=(keys,x)=>{
 for(let i=1;i<keys.length;i++)if(x<=keys[i][0]){
  const [a,u]=keys[i-1],[b,v]=keys[i];
  return u+(v-u)*ease((x-a)/(b-a));
 }
 return keys.at(-1)[1];
};
// Horse rig lists left front, left hind, right front, right hind.
// Offset the paired contacts, with much shorter fore recovery after landing.
const offsets=[.47,0,.57,.12];
const fore=[[0,-.74],[.35,.55],[.64,.33],[.83,-.38],[1,-.74]];
const hind=[[0,-.59],[.37,.70],[.59,.39],[.78,-.69],[1,-.59]];
const takeoff=[[0,0],[.16,-.23],[.42,-.10],[.76,.18],[.9,.07],[1,0]];
const foreJump=[[0,0],[.15,-.20],[.39,.86],[.58,.60],[.77,-.54],[.92,-.20],[1,0]];
const hindJump=[[0,0],[.23,.64],[.42,.43],[.63,-.76],[.85,-.49],[1,0]];
export function createHorsePerformance() {
 let phase=0,blend=0,landing=0;
 return (dt,motion={},out)=>{
  dt=Math.min(.05,Math.max(0,dt||0));
  const flying=Number.isFinite(motion.jump);
  const target=motion.mounted&&motion.moving&&!motion.reverse?1:0;
  blend+=(target-blend)*(1-Math.exp(-dt*(target?10:16)));
  phase=(phase+dt*1.95*blend)%1;
  if(flying)landing=1;
  else landing*=Math.exp(-dt*17);
  const a=flying?Math.max(0,Math.min(1,motion.jump)):0;
  const air=flying?ease(a/.13)*(1-ease((a-.83)/.17)):0;
  const drive=blend*(1-air);
  const pulse=Math.cos(tau*(phase-.29));
  for(let i=0;i<4;i++){
   const front=i%2===0,p=(phase-offsets[i]+1)%1;
   const gait=curve(front?fore:hind,p);
   const jumpAt=Math.min(1,Math.max(0,a+(.5-i/3)*.055*Math.sin(Math.PI*a)));
   out.legs[i]=gait*drive+(flying?curve(front?foreJump:hindJump,jumpAt):0);
  }
  out.drive=drive;out.air=air;out.weight=Math.max(blend,air);
  out.pitch=.075*Math.sin(tau*(phase-.42))*drive+curve(takeoff,a);
  out.bob=.079*(.46+.54*pulse)*drive-(flying?0:.025*landing);
  out.head=-out.pitch*.54+.055*Math.sin(tau*(phase-.47))*drive;
  out.tail=-.135*drive+.17*Math.sin(Math.PI*a);
  return out;
 };
}
