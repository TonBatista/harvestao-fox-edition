// Movement always uses the run clip. The stick still controls the pace,
// with a minimum jogging pace outside its dead zone.
export const RUN_CYCLE_DISTANCE=1.82;
export const RUN_MAX_SPEED=4.6;
export const RUN_DEAD_ZONE=.045;
export function playerRunSpeed(strength){
 if(!Number.isFinite(strength)||strength<=RUN_DEAD_ZONE)return 0;
 const amount=Math.min(1,(strength-RUN_DEAD_ZONE)/(1-RUN_DEAD_ZONE));
 return RUN_MAX_SPEED*(.62+.38*amount);
}
export function playerRunMotion(speed,moving){
 if(!moving||!Number.isFinite(speed)||speed<=0)return 0;
 return Math.min(1,speed/2.45);
}
