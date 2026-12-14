// Keep the whole settle and the last folds visible before dimming the room.
const SETTLE=4.85,FADE_OUT=SETTLE+.78,NIGHT=FADE_OUT+2.15,MORNING=NIGHT+.75;
const GET_UP=MORNING+1.08,WAKE=3.05;
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};

export function mountSleepTransition({world,state,advance,save,hud,audio,beforeOpen}){
 const shade=document.createElement('div');
 shade.id='sleepFade';shade.setAttribute('aria-hidden','true');
 shade.style.cssText='position:fixed;inset:0;z-index:10000;background:#172124;opacity:0;pointer-events:none;transition:none';
 document.body.append(shade);
 let time=0,running=false,advanced=false,piano=false,crowed=false,exit=null;
 return {
  get active(){return running},
  start(){
   if(running)return;
   beforeOpen();world.cancelVehicleControl?.();
   if(world.area!=='house')world.travel('house',[0,3.3],true);
   // Prefer the open bedside found by the world, falling back to the
   // player's original floor space if both edges are obstructed.
   exit={x:state.player.x,z:state.player.z,angle:state.player.angle||0};
   time=0;advanced=piano=crowed=false;running=true;
   shade.style.pointerEvents='all';exit=world.setSleepScene({stage:'settle',progress:0})??exit;
  },
  update(dt){
   if(!running)return;
   time+=dt;
   if(time<SETTLE)world.setSleepScene({stage:'settle',progress:time/SETTLE});
   else if(time<GET_UP)world.setSleepScene({stage:'asleep',progress:1});
   else world.setSleepScene({stage:'wake',progress:Math.min(1,(time-GET_UP)/WAKE)});
   if(time>=FADE_OUT&&!piano){piano=true;audio.sleepPiano()}
   if(time>=NIGHT&&!advanced){
    advanced=true;advance();world.rebuild();world.travel('house',[exit.x,exit.z],true);
    state.player.angle=exit.angle;hud();save();
   }
   if(time>=MORNING&&!crowed){crowed=true;audio.rooster()}
   shade.style.opacity=String(ease((time-FADE_OUT)/(NIGHT-FADE_OUT))*(1-ease((time-MORNING)/1.84)));
   if(time>=GET_UP+WAKE){
    running=false;world.setSleepScene(null);state.player.angle=exit.angle;
    shade.style.opacity='0';shade.style.pointerEvents='none';hud();save();
   }
  }
 };
}
