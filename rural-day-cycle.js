export const clamp01=x=>Math.min(1,Math.max(0,x));
export function ease(x,a,b){const t=clamp01((x-a)/(b-a));return t*t*(3-2*t)}
export function ruralDayPhase(minutes){
 const t=((Number(minutes)||0)%1440+1440)%1440;
 const dusk=ease(t,1080,1260),dawn=ease(t,345,445),night=Math.max(dusk,1-dawn);
 return {t,night,evening:dusk,amber:Math.max(.62*ease(t,335,395)*(1-ease(t,400,505)),ease(t,980,1065)*(1-ease(t,1080,1190))),lamps:Math.max(ease(t,1065,1165),1-ease(t,380,435))};
}
const range=(random,a,b)=>a+(b-a)*random();
export function ruralWildlifeCall({minutes,indoors=false,weather='sun',season=0,area},random=Math.random){
 if(indoors)return null;
 const p=ruralDayPhase(minutes);
 if(p.night>.28){const r=random();return {kind:r<.48&&weather!=='rain'?'cricket':r<.76||weather==='rain'?'frog':'owl',wait:range(random,9,27)};}
 if(p.t>=720&&p.t<1065&&weather!=='rain'&&season!==3&&area!=='mountain')return {kind:'cicada',wait:range(random,16,36)};
 return null;
}
export function createRuralWildlifeClock(random=Math.random){
 let wait=range(random,2,6);
 return (dt,setting)=>{
  if(!(dt>0))return null;
  wait-=Math.min(dt,1);
  if(wait>0)return null;
  const call=ruralWildlifeCall(setting,random);
  wait=call?.wait??range(random,2,4);
  return call?.kind??null;
 };
}
