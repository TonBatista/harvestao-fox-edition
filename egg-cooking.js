import {FRIED_EGG_WINDOW,friedEggTiming} from './player-skills.js?v=4';
const label=(s)=>s.rank===0?'Ovo queimado':'Ovo frito';

export function playEggCooking(dialog,complete){
 dialog.replaceChildren();
 const heading=document.createElement('h2');
 heading.id='ruralUtilityTitle';heading.textContent='Cozinha da fazenda';
 const art=document.createElement('div');
 art.style.cssText='margin:0 auto 12px;max-width:340px;overflow:hidden;border-radius:18px;background:#f5e9cc';
 art.innerHTML=`<svg viewBox="0 0 340 174" style="display:block;width:100%;height:auto" aria-hidden="true">
 <defs><linearGradient id="castIron" x2="0" y2="1"><stop stop-color="#687168"/><stop offset="1" stop-color="#303934"/></linearGradient></defs>
 <path d="M0 132H340V174H0z" fill="#e5cf9e"/><path d="M0 152H340M0 165H340" stroke="#c9ad77" opacity=".45"/>
 <ellipse cx="151" cy="139" rx="104" ry="18" fill="#8f5e3b" opacity=".18"/>
 <path d="M85 121H212Q221 121 228 134L233 145H67l7-11q3-13 11-13Z" fill="#566058" stroke="#353c36" stroke-width="3"/>
 <path d="M94 125q5-16 10-15l4 11 7-14 8 14 10-17 10 17 9-14 8 14 9-14 8 14 9-14 6 16Z" fill="#e5a149"/>
 <path d="m211 105 65-25q12-4 14 4t-10 13l-69 24Z" fill="#403930" stroke="#2c2e2a" stroke-width="4"/>
 <path d="M69 105v10c0 19 37 29 80 29s79-11 79-30v-9" fill="#29312e"/>
 <ellipse cx="149" cy="105" rx="80" ry="30" fill="url(#castIron)" stroke="#29312e" stroke-width="4"/>
 <ellipse cx="149" cy="105" rx="69" ry="23" fill="#424c45" stroke="#8f9a82" stroke-width="1.5"/>
 <g data-smoke opacity="0" fill="none" stroke="#716763" stroke-width="4" stroke-linecap="round"><path d="M132 83c-22-17 14-20 0-39M151 73c-16-14 15-20 6-37M171 78c-9-15 16-20 10-33"/></g>
 <g data-egg><path data-white d="M110 102q-7-11 14-14 7-13 21-7 14-7 26 4 22 1 17 19-2 14-24 14-12 9-30 1-24-2-24-17Z" fill="#ffefcf" stroke="#d7b886" stroke-width="2"/><ellipse data-yolk cx="149" cy="99" rx="16" ry="10" fill="#edb451"/><path data-shine d="M143 95q5-4 10-2" fill="none" stroke="#ffe299" stroke-width="2" stroke-linecap="round"/></g>
 <g data-bag opacity="0" transform="translate(271 112)"><path d="M11 10V7a8 8 0 0 1 16 0v3" fill="none" stroke="#744e31" stroke-width="3"/><rect x="1" y="10" width="36" height="41" rx="9" fill="#bb8650" stroke="#744e31" stroke-width="3"/><rect x="7" y="28" width="24" height="16" rx="4" fill="#d8a76d" stroke="#744e31" stroke-width="2"/><path d="M17 29v7h4v-7" stroke="#734e33" fill="none"/></g></svg>`;
 const meter=document.createElement('div');
 meter.style.cssText='margin:0 auto 12px;max-width:340px';
 const track=document.createElement('div'),target=document.createElement('div'),fill=document.createElement('div'),marker=document.createElement('div'),hint=document.createElement('p');
 const {readyAt,expiresAt}=FRIED_EGG_WINDOW,startPct=readyAt/expiresAt*100;
 track.style.cssText='position:relative;height:20px;border:2px solid #6b563c;border-radius:12px;overflow:hidden;background:#493f34';
 target.style.cssText='position:absolute;inset:0 0 0 '+startPct+'%;background:#678447;border-left:2px solid #e0edaa';
 fill.style.cssText='position:absolute;inset:0;background:#edbc68;transform-origin:left;transform:scaleX(0);opacity:.9';
 marker.style.cssText='position:absolute;top:50%;height:14px;width:3px;left:0%;transform:translate(-50%,-50%);border-radius:3px;background:#fff6d1;box-shadow:0 0 3px #34271b';
 hint.textContent='Aperte X quando a barra entrar na faixa verde.';
 hint.style.cssText='font-size:.83rem;margin:6px 0 0;text-align:center';
 track.setAttribute('aria-hidden','true');track.append(target,fill,marker);meter.append(track,hint);
 const status=document.createElement('p');status.setAttribute('role','status'); status.style.minHeight='2.5em';status.textContent='O ovo está na frigideira…';
 const button=document.createElement('button');button.type='button';button.className='primary';button.textContent='Retirar da frigideira (X)';
 dialog.append(heading,art,meter,status,button);
 if(!dialog.open)dialog.showModal();
 const egg=art.querySelector('[data-egg]'),smoke=art.querySelector('[data-smoke]'),bag=art.querySelector('[data-bag]');
 egg.style.transformBox="fill-box";egg.style.transformOrigin="center";
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let timers=[],frame=0;
 const schedule=(fn,ms)=>timers.push(setTimeout(fn,ms));
 const cleanup=()=>{timers.forEach(clearTimeout);timers=[];if(frame)cancelAnimationFrame(frame);frame=0};
 dialog.addEventListener('close',cleanup,{once:true});
 const started=performance.now();
 let finished=false;
 function drawMeter(elapsed){
  const fraction=Math.max(0,Math.min(1,elapsed/expiresAt)),ready=friedEggTiming(elapsed)==='ready';
  fill.style.transform='scaleX('+fraction+')';fill.style.background=ready?'#bed97d':'#edbc68';marker.style.left=fraction*100+'%';
  return ready;
 }
 function tick(){
  if(finished||!dialog.open||!dialog.contains(art))return;
  const elapsed=performance.now()-started;
  if(drawMeter(elapsed)&&status.textContent!=='Agora! Aperte X.')status.textContent='Agora! Aperte X.';
  if(elapsed<=expiresAt)frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
 function resolve(timing){
  if(finished||!dialog.open||!dialog.contains(art))return;
  drawMeter(performance.now()-started);finished=true;cleanup();
  button.disabled=true;
  const dish=complete(timing);
  if(!dish?.changed){status.textContent=dish?.message||'O ovo não foi preparado.';next();return;}
  smoke.setAttribute('opacity',dish.rank===0?'.9':'.42');
  if(!reduced)smoke.animate?.([{transform:'translateY(10px)',opacity:0},{transform:'translateY(-7px)',opacity:dish.rank===0?.9:.42}],{duration:370,fill:'forwards'});
  if(dish.rank===0){
   art.querySelector('[data-white]').setAttribute('fill','#282421');
   art.querySelector('[data-white]').setAttribute('stroke','#564333');
   art.querySelector('[data-yolk]').setAttribute('fill','#4b372c');
   art.querySelector('[data-shine]').setAttribute('stroke','#74533c');
   status.textContent='Queimou!';
  }
  function deposit(){
   egg.setAttribute('opacity','0');bag.setAttribute('opacity','1');
   status.textContent=label(dish)+' → mochila';next();
  }
  if(reduced){deposit();return}
  schedule(()=>{bag.setAttribute('opacity','1');egg.animate?.([{transform:'translate(0,0)',opacity:1},{transform:'translate(76px,-52px) scale(.73)',opacity:1},{transform:'translate(139px,34px) scale(.36)',opacity:0}],{duration:490,fill:'forwards',easing:'ease-in-out'})},610);
  schedule(deposit,1100);
 }
 function next(){button.textContent='Continuar';button.disabled=false;button.onclick=()=>dialog.close();button.focus()}
 button.onclick=()=>resolve(friedEggTiming(performance.now()-started));
 button.focus();
 if(!reduced)egg.animate?.([{transform:'translateY(-25px)',opacity:.2},{transform:'translateY(0)',opacity:1}],{duration:360,easing:'ease-in'});
 schedule(()=>{
  art.querySelector('[data-white]').setAttribute('stroke','#e2ad65');
  smoke.setAttribute('opacity','.32');
  if(!reduced)smoke.animate?.([{transform:'translateY(6px)',opacity:.12},{transform:'translateY(-5px)',opacity:.35}],{duration:420});
 },readyAt);
 schedule(()=>resolve('burnt'),expiresAt+10);
}
