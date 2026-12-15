import {createRuralWildlifeClock} from './rural-day-cycle.js?v=0.60.19';
export function createRuralWildlifeAudio(random=Math.random){
 const pick=createRuralWildlifeClock(random),notes=new Set();
 function pulse(ctx,bus,when,len,start,end,volume,type='sine',pan=0){
  if(!(volume>0))return;const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner?.();
  o.type=type;o.frequency.setValueAtTime(start,when);o.frequency.exponentialRampToValueAtTime(end,when+len*.83);
  g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(volume,when+Math.min(.09,len*.26));g.gain.exponentialRampToValueAtTime(.0001,when+len);
  o.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(bus)}else g.connect(bus);
  notes.add(o);o.onended=()=>{o.disconnect();g.disconnect();p?.disconnect();notes.delete(o)};o.start(when);o.stop(when+len+.005);
 }
 function shimmer(ctx,bus,noise,t,len,pan,volume,hz,rate){
  const b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),flutter=ctx.createGain(),osc=ctx.createOscillator(),depth=ctx.createGain(),p=ctx.createStereoPanner?.();
  b.buffer=noise; b.loop=true; f.type='bandpass';f.frequency.value=hz;f.Q.value=3.2;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.15);g.gain.setValueAtTime(volume,t+len*.59);g.gain.exponentialRampToValueAtTime(.0001,t+len);flutter.gain.value=.55;depth.gain.value=.45;osc.frequency.value=rate;
  b.connect(f);f.connect(g);g.connect(flutter);osc.connect(depth);depth.connect(flutter.gain);if(p){p.pan.value=pan;flutter.connect(p);p.connect(bus)}else flutter.connect(bus);
  notes.add(b);b.onended=()=>{b.disconnect();f.disconnect();g.disconnect();flutter.disconnect();osc.disconnect();depth.disconnect();p?.disconnect();notes.delete(b)};
  b.start(t,random());b.stop(t+len+.03);osc.start(t);osc.stop(t+len+.04);
 }
 function update(dt,setting,{ctx,bus,noise,audible}){
  if(!ctx||!audible||setting.indoors||ctx.state!=='running'){stop();return;}
  const call=pick(dt,setting);if(!call)return;
  const now=ctx.currentTime+.06,pan=(random()-.5)*1.25,pitch=.89+random()*.2,volume=.78+random()*.33;
  if(call==='owl')for(const [i,d] of [0,.40,1.03,1.37].entries()){
   const h=(i%2?342:390)*pitch;
   pulse(ctx,bus,now+d,.32,h*1.13,h*.82,.043*volume,'sine',pan);
   pulse(ctx,bus,now+d,.26,h*2.02,h*1.65,.010*volume,'sine',pan);
  }else if(call==='frog')for(const [i,d] of [0,.24,.64].entries()){
   pulse(ctx,bus,now+d,.19,(122-i*5)*pitch,(78+i*3)*pitch,.032*volume,'triangle',pan);
   if(noise)shimmer(ctx,bus,noise,now+d,.29,pan,.017*volume,690*pitch,29);
  }else if(call==='cricket')for(let i=0;i<3;i++)for(let n=0;n<3;n++){
   const t=now+i*(.40+random()*.10)+n*.038;
   pulse(ctx,bus,t,.033,4050*pitch,3700*pitch,.010*volume,'sine',pan);
   pulse(ctx,bus,t,.028,4930*pitch,4200*pitch,.005*volume,'sine',pan);
  }else if(noise)shimmer(ctx,bus,noise,now,1.1+random()*1.8,pan,.084*volume,3850*pitch,54);
 }
 function stop(){for(const node of notes)try{node.stop()}catch{}notes.clear();}
 return {update,stop};
}
