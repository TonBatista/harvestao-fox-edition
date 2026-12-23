import {districts} from './v5-layout.js?v=0.61.3';
import {lakeLots} from './homestead-rules.js?v=0.61.3';
import {INTERIOR_DESTINATIONS} from './interior-catalog.js?v=0.61.10';
// Câmera ortográfica vertical, norte no topo. Uma unidade da vista = um metro.
const project=(area,x,z)=>[districts[area][0]+x+240,districts[area][1]+z+156];
const pins=[
 ['Vila','Praça da Vila Santa Cruz','village',0,1.7,216,174],
 ['Fazenda','Sua fazenda','farm',0,0,129,221],
 ['Haras','Haras Boa Esperança','haras',0,0,140,123],
 ['Lago','Lago dos Ipês','lake',0,0,108,49],
 ['Praia','Praia','beach',0,5,306,253],
 ['Farol','Farol da Maré','beach',-2.5,-9.1,372,204],
 ['Serra','Serra','mountain',0,0,349,62],
 ['Cachoeira','Cachoeira da serra','mountain',-6,-10,280,42],
 ['Ponte','Ponte do desfiladeiro','valleyTrail',70,-41,336,126]
];
export function atlasPosition(state,region){
 const {id,portals}=region;
 if(districts[id])return project(id,state.player.x,state.player.z);
 // As saídas já acompanham as reformas dos edifícios e as casas rotacionadas.
 const exit=portals.find(p=>p.spawn&&districts[p.to]);
 if(id==='homestead'||portals.some(p=>p.to==='homestead')){
  const lot=lakeLots(state).find(l=>l.id===(region.lotId||state.buildingReturn?.lotId||state.homesteads.selected));
  if(lot)return project('lake',lot.x,lot.z);
 }
 if(id==='lighthouseUpper')return project('beach',-2.5,-9.1);
 if(exit)return project(exit.to,...exit.spawn);
 const place=INTERIOR_DESTINATIONS.find(p=>p.id===id);
 return place&&districts[place.exterior]?project(place.exterior,...place.entry):null;
}
export function mountValleyMap({state,world,stop,paused}){
 const byId=id=>document.getElementById(id),dialog=byId('mapDialog'),trigger=byId('mapButton');
 const sheet=byId('atlasSheet'),viewport=byId('atlasView'),marker=byId('atlasMarker');
 const info=byId('atlasInfo'),zoom=byId('atlasZoom'),legend=byId('atlasLegend');
 const position=(node,x,y)=>{node.style.left=x/408*100+'%';node.style.top=y/300*100+'%'};
 const buttons=[];
 let focus,here,selected=-1,scale=1;
 function center([x,y]){
  viewport.scrollLeft=sheet.clientWidth*x/408-viewport.clientWidth/2;
  viewport.scrollTop=sheet.clientHeight*y/300-viewport.clientHeight/2;
 }
 function select(index){
  selected=index;
  for(const [b,i] of buttons)b.setAttribute('aria-pressed',String(i===index));
  info.textContent=index<0?'Toque nos números para identificar os lugares.':pins[index][1];
  if(scale>1)center(index<0?here:project(...pins[index].slice(2,5)));
 }
 pins.forEach(([short,name,area,x,z,u,v],i)=>{
  const [a,b]=project(area,x,z);
  byId('atlasLines').insertAdjacentHTML('beforeend',`<path d="M${a} ${b}L${u} ${v}"/><circle cx="${a}" cy="${b}" r="2.3"/>`);
  for(const container of [sheet,legend]){
   const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label',name);
   btn.innerHTML='<b>'+(i+1)+'</b>';btn.onclick=()=>select(i);
   if(container===sheet){btn.className='atlasPin';position(btn,u,v)}
   else btn.append(short);
   container.append(btn);buttons.push([btn,i]);
  }
 });
 zoom.onclick=()=>{
  scale=scale===1?2.4:1;sheet.style.width=scale*100+'%';
  zoom.textContent=scale===1?'Ampliar':'Ver tudo';select(selected);
 };
 trigger.onclick=()=>{
  if(paused())return;
  focus=document.activeElement;stop();here=atlasPosition(state,world.region);
  marker.hidden=!here;if(here)position(marker,...here);
  byId('mapCurrent').textContent=world.region.label;
  scale=1;sheet.style.width='100%';zoom.textContent='Ampliar';select(-1);
  dialog.showModal();dialog.scrollTop=0;viewport.scrollTo(0,0);
 };
 dialog.addEventListener('close',()=>{
  stop();(focus instanceof HTMLButtonElement&&focus.isConnected?focus:trigger).focus({preventScroll:true});
 });
 // Segura também o X de interação e as teclas repetidas enquanto o mapa tem foco.
 window.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  e.stopImmediatePropagation();
  if(['KeyM','Escape','KeyY'].includes(e.code)){e.preventDefault();if(!e.repeat)dialog.close()}
 },true);
}
