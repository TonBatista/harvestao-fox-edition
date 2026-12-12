import {migrateProfile,applyProfile,DEFAULT_PROFILE,DOG_COATS,ATELIER_HATS,NEW_OUTFITS} from './profile-rules.js?v=0609';
const LOOKS={overalls:'SemBone',summer:'Verao','winter-concept':'Inverno',rain:'Chuva',camping:'Exploracao'};
const HATS=[['none','Sem chapéu'],['cap','Boné original'],['straw','Safari'],['beanie','Gorro de inverno'],...ATELIER_HATS.map(([id,n])=>[id,id==='ushanka'?'Ushanka':n])];
const COLORS=[['hatColor','Chapéu'],['clothesColor','Roupa'],['hairColor','Cabelo']];
const field=(name,label)=>'<label class="fox-dye">'+label+'<input id="fox-'+name+'" type="color" aria-label="Cor: '+label+'"></label>';
const picker=(id,label)=>'<div class="fox-picker"><label for="'+id+'">'+label+'</label><div><button type="button" data-cycle="'+id+'" data-step="-1" aria-label="'+label+' anterior">‹</button><select id="'+id+'"></select><button type="button" data-cycle="'+id+'" data-step="1" aria-label="Próximo: '+label+'">›</button></div></div>';
export function mountProfileMenu({state,beforeOpen=()=>{},onApply=()=>{}}){
 const dialog=document.createElement('dialog');dialog.id='profileMenu';dialog.setAttribute('aria-labelledby','profileTitle');document.body.append(dialog);
 dialog.innerHTML=`<form class="profile-form fox-atelier-form">
 <div class="profile-heading"><div><span class="profile-eyebrow">HARVESTÃO · FOX EDITION</span><h2 id="profileTitle">Seu estilo no campo</h2><p>Combine a roupa e o chapéu do seu jeito.</p></div><button type="button" class="profile-close" aria-label="Fechar">×</button></div>
 <div class="fox-atelier-layout"><figure class="fox-preview"><div class="fox-preview-crop"><img alt="Referência do traje nas cores originais"></div><figcaption>Referência do traje</figcaption></figure>
 <div class="fox-atelier-controls"><fieldset class="fox-character"><legend>Personagem</legend><div><label><input type="radio" name="fox-character" value="male"><span>Fazendeiro</span></label><label><input type="radio" name="fox-character" value="female"><span>Fazendeira</span></label></div></fieldset><label class="fox-braids" hidden><input type="checkbox" id="fox-braids"><span>Usar tranças</span></label>
 ${picker('fox-hat','Chapéu')}${picker('fox-outfit','Roupa')}
 <fieldset class="fox-colors"><legend>Cores</legend><div>${COLORS.map(([n,l])=>field(n,l)).join('')}</div><button class="secondary fox-reset" type="button">Voltar às cores originais</button></fieldset>
 <details class="fox-details"><summary>Nome da fazenda e companheiro</summary><div class="fox-details-grid"><label for="fox-player-name">Seu nome<input id="fox-player-name" maxlength="48"></label><label for="fox-farm-name">Nome da fazenda<input id="fox-farm-name" maxlength="48"></label><label for="fox-dog-name">Cachorro<input id="fox-dog-name" maxlength="48"></label><label for="fox-dog-coat">Pelagem<select id="fox-dog-coat"></select></label></div></details>
 <p class="profile-error" role="status" aria-live="polite"></p><button class="profile-submit primary" type="submit">Pronto</button></div></div></form>`;
 const get=n=>dialog.querySelector(n),form=get('form'),characters=[...dialog.querySelectorAll('input[name=fox-character]')],braids=get('#fox-braids'),hat=get('#fox-hat'),outfit=get('#fox-outfit'),details=get('.fox-details'),status=get('.profile-error'),submit=get('.profile-submit'),closer=get('.profile-close');
 const names=[get('#fox-player-name'),get('#fox-farm-name'),get('#fox-dog-name'),get('#fox-dog-coat')];
 const colors=Object.fromEntries(COLORS.map(([n])=>[n,get('#fox-'+n)]));
 const character=()=>characters.find(b=>b.checked)?.value||'male';
 const flags={};let initial=false,context='profile';
 for(const [id,name] of HATS)hat.add(new Option(name,id));
 for(const [id,name] of NEW_OUTFITS)outfit.add(new Option(name,id));
 for(const c of DOG_COATS)names[3].add(new Option(c.label,c.value));
 const menuButton=document.createElement('button');menuButton.type='button';menuButton.className='secondary';menuButton.id='profileButton';menuButton.textContent='Meu perfil e avatar';document.getElementById('helpButton')?.after(menuButton);
 function preview(){
  const image=get('.fox-preview img'),f=new URL('./farmer-ton/atelier-previews/'+LOOKS[outfit.value]+'.jpg',import.meta.url).href;
  if(f!==image.src)image.src=f;
  get('.fox-preview-crop').dataset.sex=character();braids.closest('label').hidden=character()!=='female';braids.disabled=character()!=='female';colors.hatColor.disabled=hat.value==='none';
  get('.fox-preview figcaption').textContent=character()==='female'&&!braids.checked?'Referência do traje · no jogo, sem tranças':'Referência do traje';
 }
 function refresh(){
  const p=migrateProfile(state);
  for(const choice of characters)choice.checked=choice.value===p.sex;
  braids.checked=p.braids;hat.value=p.hat;outfit.value=p.outfit;
  for(const [n,input] of Object.entries(colors)){input.value=p[n]??DEFAULT_PROFILE[n];flags[n+'Custom']=Boolean(p[n+'Custom']);}
  [names[0].value,names[1].value,names[2].value,names[3].value]=[p.playerName,p.farmName,state.companion.name,state.companion.coat];
  status.textContent='';preview();
 }
 function appearance(){return {sex:character(),braids:braids.checked,hat:hat.value,outfit:outfit.value,...Object.fromEntries(Object.entries(colors).map(([n,input])=>[n,input.value])),...flags};}
 function save(quick){
  const p=state.profile,draft={...p,...appearance(),...(quick?{}:{playerName:names[0].value,farmName:names[1].value,dogName:names[2].value,dogCoat:names[3].value})};
  const r=applyProfile(state,draft);if(!r.ok){status.textContent=r.message;return false;}
  if(r.changed||!quick)onApply(state.profile,{quick});
  status.textContent=quick&&r.changed?'Visual atualizado.':'';
  return true;
 }
 function changed(){preview();if(!initial)save(true);}
 function open(isInitial=false,source='profile'){
  initial=Boolean(isInitial);context=source;document.querySelector('#menu')?.close();beforeOpen();refresh();
  get('#profileTitle').textContent=initial?'Monte seu personagem':context==='shop'?'Ateliê da Rosa':context==='wardrobe'?'Guarda-roupa':'Meu perfil e avatar';
  details.hidden=!initial&&context!=='profile';details.open=initial;closer.hidden=initial;
  submit.textContent=initial?'Entrar na fazenda':'Pronto';
  if(!dialog.open)dialog.showModal();
 }
 for(const a of [...characters,braids,hat,outfit])a.onchange=changed;
 for(const b of form.querySelectorAll('[data-cycle]'))b.onclick=()=>{const a=get('#'+b.dataset.cycle);a.selectedIndex=(a.selectedIndex+Number(b.dataset.step)+a.length)%a.length;changed();};
 for(const [n,input] of Object.entries(colors))input.onchange=()=>{flags[n+'Custom']=true;changed();};
 get('.fox-reset').onclick=()=>{for(const [n,input] of Object.entries(colors)){input.value=DEFAULT_PROFILE[n];flags[n+'Custom']=false;}changed();};
 form.onsubmit=e=>{e.preventDefault();if(save(false))dialog.close();};
 closer.onclick=()=>dialog.close();
 dialog.addEventListener('cancel',e=>{if(initial)e.preventDefault();});
 menuButton.onclick=()=>open();refresh();return {open,refresh};
}
