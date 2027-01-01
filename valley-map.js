import {capeZ,hall} from "./survey7.js";
import {planned,bandstand} from './plan7.js';
import {districts} from './v5-layout.js?v=0.61.3';
import {lakeLots} from './homestead-rules.js?v=0.61.3';
import {INTERIOR_DESTINATIONS} from './interior-catalog.js?v=0.61.11';
// Câmera ortográfica vertical, norte no topo. Uma unidade da vista = um metro.
const project=(area,x,z)=>[districts[area][0]+x+144,districts[area][1]+z+156];
const pins=[
 ['Vila','Praça Nicanor Sampaio Albers','village',0,planned?bandstand:1.7,170,165],
 ['Fazenda','Sua fazenda','farm',0,0,36,220],
 ['Haras','Haras Boa Esperança','haras',0,0,46,130],
 ['Lago','Represa Morelli','lake',0,0,60,39],
 ['Praia','Praia','beach',0,5,236,planned?259:205],
 ['Farol','Farol da Maré','beach',11,capeZ,287,150],
 ['Serra','Serra','mountain',0,0,250,52],
 ['Cachoeira','Cachoeira da serra','mountain',-6,-10,195,42],
 ['Paço','Prefeitura e polícia','valleyTrail',...hall,145,planned?54:72],
  planned?['Barragem','Vertedouro da represa','valleyTrail',7,-104,126,30]:['Barragem','Vertedouro da represa','lake',17.8,11,113,64],
 ['Ponte','Ponte do desfiladeiro','valleyTrail',70,-41,241,108]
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
 if(id==='lighthouseUpper')return project('beach',9.35,capeZ);
 if(exit)return project(exit.to,...exit.spawn);
 const place=INTERIOR_DESTINATIONS.find(p=>p.id===id);
 return place&&districts[place.exterior]?project(place.exterior,...place.entry):null;
}
export function mountValleyMap({state,world,stop,paused}){
 const byId=id=>document.getElementById(id),dialog=byId('mapDialog'),trigger=byId('mapButton');
 const sheet=byId('atlasSheet'),viewport=byId('atlasView'),marker=byId('atlasMarker');
 if(planned)sheet.querySelector('img').src='planta7.webp?v=0.62.12';
 const info=byId('atlasInfo'),zoom=byId('atlasZoom'),legend=byId('atlasLegend');
 const position=(node,x,y)=>{node.style.left=x/312*100+'%';node.style.top=y/300*100+'%'};
 const buttons=[];
 let focus,here,selected=-1,scale=1;
 function center([x,y]){
  viewport.scrollLeft=sheet.clientWidth*x/312-viewport.clientWidth/2;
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
