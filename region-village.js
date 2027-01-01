import {meadowOnCityPavement,cityGrassBase} from './street-surface.js';
import {matriz} from './architecture7.js';
import {gardens} from './plan7-town.js';
import {planned,shift,site,homeSites} from './plan7.js';
import {square} from './santa-cruz.js?v=0.61.2';
import {bindPilot} from './revisao/resident-pilot.js?v=0.60.25';
import {pilotIdByName} from './personagens/interaction-pilot.mjs?v=0.60.25';
import {pavement,pavingLift,onVillagePavement} from './village-streets.js?v=0.61.11';
import {VILLAGE_BOUNDS,VILLAGE_BEACH,VILLAGE_MOUNTAIN,distanceToStream} from './village-layout.js?v=0.50';
import {buildGazebo,buildLaneHomes} from './rural-village.js?v=0.61.15';
import {addNewResidents} from './new-residents.js?v=0.60.25';
import {addInteriorEntrances} from './interior-catalog.js?v=0.61.11';
import {addMapFauna} from './fauna-art.js?v=0.61.0';
import * as T from './three.module.js';
import {createKit} from './region-kit.js?v=0.61.0';
export function buildVillage(state={}){const k=createKit(),F=k.fixed,D=k.dynamic,C={cream:'#ddcfad',timber:'#927354',dark:'#574c40',stone:'#b5b3a0',paving:'#b8b9a5',grass:'#93a472',sage:'#7b9279',clay:'#bd8a66',rose:'#b59391',slate:'#738184',blue:'#93b0b7',gold:'#cdb878',leaf:'#789155'};
k.floor(C.grass,74,121,0,33.5,-.045,'moss');
if(planned)k.floor(C.grass,45,83,59.5,28.5,-.045,'moss');
// Move a frontage as one unit, including its doorway, signs and collision.
function frontage(id,dx,dz,build){
 if(planned){const [u,v]=shift(id);dx+=u;dz+=v}
 const marks=[F.children.length,k.colliders.length,k.interactions.length,k.portals.length,k.signs.length];
 build();
 for(const obj of F.children.slice(marks[0])){obj.position.x+=dx;obj.position.z+=dz}
 const points=new Set([...k.colliders.slice(marks[1]),...k.interactions.slice(marks[2]),...k.portals.slice(marks[3]),...k.signs.slice(marks[4])]);
 for(const p of points){p.x+=dx;p.z+=dz;if(p.sign){p.sign.x+=dx;p.sign.z+=dz}}
}
function porch(x,z,w,color,striped=false){const g=new T.Group();g.position.set(x,0,z);F.add(g);for(const dx of [-w/2+.12,w/2-.12]){k.box(g,C.timber,dx,1.05,.72,.12,2.1,.12,'wood');k.roundSolid(x+dx,z+.72,.085)}for(let i=0;i<10;i++){const strip=k.box(g,striped&&i%2?'#ddd4b9':color,-w/2+(i+.5)*w/10,2.11,.30,w/10+.018,.07,1.35,'fabric');strip.rotation.x=.12;k.ball(g,striped&&i%2?'#ddd4b9':color,-w/2+(i+.5)*w/10,1.98,.96,w/20,.105,.045,'fabric')}k.box(g,C.timber,0,2.08,1,w+.08,.10,.10,'wood');return g}
function flowerBed(x,z){k.cyl(F,'#b9ac8b',x,.14,z,.76,.20,'stone');k.cyl(F,'#665d47',x,.25,z,.65,.025,'earth');for(let i=0;i<6;i++){const a=i*Math.PI/3;k.plant(x+Math.cos(a)*.41,z+Math.sin(a)*.41,.32,i%2?'#c7a1b0':'#d8c785')}k.plant(x,z,.42,'#c3ad78');k.roundSolid(x,z,.70)}
function bench(x,z,angle=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;F.add(g);for(const dx of [-.75,.75])for(const dz of [-.23,.23])k.box(g,C.dark,dx,.22,dz,.075,.44,.085,'plain');for(let i=0;i<4;i++)k.box(g,'#b69c72',0,.46,-.29+i*.19,1.9,.085,.15,'wood');for(let i=0;i<3;i++)k.box(g,'#a58c66',0,.72+i*.15,-.34,1.9,.105,.075,'wood');for(const dx of [-.75,.75])k.box(g,C.dark,dx,.72,-.34,.06,.7,.065,'plain');k.solid(x,z,2.05,.8,{angle});k.interact({x,z:z+.8,label:'Descansar no banco',type:'info',data:{text:'Uma pausa na praça. A sombra das árvores e os pássaros tornam a vila ainda mais tranquila.'},radius:1.3})}
const lanternGlass=new T.MeshStandardMaterial({color:'#e5c78c',emissive:'#ffbb64',emissiveIntensity:0});
lanternGlass.userData.regionOwned=true;
function lamp(x,z){
 const lift=pavingLift(pavement(x,z)?.kind),first=F.children.length;
 const marker=new T.Object3D();marker.position.set(x,lift,z);
 marker.userData.nightLamp={height:2.28,material:lanternGlass};D.add(marker);
 k.cyl(F,C.dark,x,1.1,z,.045,2.2,'plain');k.cyl(F,C.stone,x,.10,z,.16,.18,'stone');k.box(F,lanternGlass,x,2.28,z,.25,.38,.25,'plain');for(const dx of [-.145,.145])for(const dz of [-.145,.145])k.box(F,C.dark,x+dx,2.28,z+dz,.035,.46,.035,'plain');const roof=k.box(F,C.dark,x,2.53,z,.40,.08,.40,'plain');roof.rotation.y=Math.PI/4;k.ball(F,C.dark,x,2.63,z,.065,.10,.065,'plain');for(const part of F.children.slice(first))part.position.y+=lift;k.roundSolid(x,z,.16)}
buildGazebo(k,state);if(planned)gardens(k);else square(k,state,(x,z)=>pavingLift(pavement(x,z)?.kind));for(const s of [-1,1])for(const z of [-2.2,2.2])bench(s*3.77,z,-s*Math.PI/2);for(const x of [-9.2,9.2])for(const z of [-5.9,9.1])lamp(x,z);k.interact({x:0,z:-1.4,label:'Praça Nicanor Sampaio Albers',type:'info',data:{text:'Vila Santa Cruz — Praça Nicanor Sampaio Albers. Ao norte fica a Capela Santa Julieta; a trilha oeste sobe até a montanha e a rua leste segue para a praia.'},radius:1.7});
frontage('chapel',9,-12,()=>{
 const chapel=new T.Group();chapel.position.set(-9,.15,-10.2);chapel.scale.setScalar(1.3);F.add(chapel);
 const nave=k.house(-9,-10.2,5.2,4.2,'#ded7c0',planned?'#b36545':'#6e7b82',null,!planned);
 const wall=k.colliders.at(-1);wall.w=6.9;wall.d=5.6;
 chapel.add(nave);if(planned)matriz(k,chapel);nave.position.set(0,0,0);
 k.sign(-4.88,-7.14,'Capela');
 const church=new T.Group();church.position.set(-1.55,0,1.64);chapel.add(church);if(planned){
  church.position.z=2.08;
  for(const side of [-1,1]){
   k.box(church,'#fff1cb',side*.64,1.85,.79,.15,3.42,.13);
   for(let j=0;j<5;j++)k.box(church,'#f8deb4',side*.63,.42+j*.27,.86,.21,.22,.08);
  }
  k.box(church,'#26716c',0,1.28,.77,.55,1.17,.09);
  k.ball(church,'#26716c',0,1.85,.77,.28,.3,.06);
  for(const dx of [-.15,0,.15])k.box(church,'#ffe3a8',dx,1.36,.84,.036,1.32,.036);
  k.box(church,'#ffdda3',0,.64,.81,.79,.13,.31);
 }k.box(church,planned?'#ffdf98':'#d4cfb8',0,2.4,0,1.48,4.8,1.52,planned?'plain':'stone');for(const y of [.22,3.45,4.65])k.box(church,'#a8ad9f',0,y,0,1.67,.15,1.70,'stone');k.box(church,'#414f4c',0,4.05,.78,.68,.72,.035,'plain');k.cyl(church,'#b39d65',0,3.97,.81,.23,.42,'plain');const steeple=new T.Mesh(new T.ConeGeometry(1.22,1.92,4),k.box(church,C.slate,0,4.76,0,1.75,.08,1.75,'clay').material);steeple.rotation.y=Math.PI/4;steeple.position.y=5.65;steeple.castShadow=steeple.receiveShadow=true;church.add(steeple);k.beam(church,'#d9d0ae',[0,6.45,0],[0,7.05,0],.036,'wood');k.beam(church,'#d9d0ae',[-.18,6.86,0],[.18,6.86,0],.036,'wood');k.interact({x:-9.65,z:-6.65,label:'Capela da vila',type:'info',data:{text:'A pequena capela da Vila Santa Cruz. O sino marca as horas e o jardim recebe os encontros da comunidade.'},radius:1.6});
const clockCanvas=document.createElement('canvas');clockCanvas.width=clockCanvas.height=128;const q=clockCanvas.getContext('2d');q.fillStyle='#eee1bd';q.beginPath();q.arc(64,64,60,0,Math.PI*2);q.fill();q.strokeStyle='#615747';q.lineWidth=4;q.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;q.beginPath();q.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);q.lineTo(64+Math.sin(a)*53,64-Math.cos(a)*53);q.stroke()}q.lineWidth=6;q.lineCap='round';q.beginPath();q.moveTo(64,64);q.lineTo(64,30);q.moveTo(64,64);q.lineTo(87,77);q.stroke();const clockMap=new T.CanvasTexture(clockCanvas);clockMap.colorSpace=T.SRGBColorSpace;const clock=new T.Mesh(new T.CircleGeometry(.44,32),new T.MeshStandardMaterial({map:clockMap,roughness:1}));clock.material.userData.regionOwned=true;clock.position.set(-1.55,2.70,planned?2.862:2.414);chapel.add(clock);});
if(planned){
 for(const [z,w,h] of [[-9.77,7.14,.15],[-9.36,4.2,.10],[-9.01,3.8,.067]])k.box(F,"#c5b39b",0,h/2,z,w,h,.46,"stone");
 k.box(F,"#bcb29b",0,.072,-12.6,7.14,.15,5.6,"stone");
}else{
for(const [z,w,h] of [[-19.37,7.14,.15],[-18.96,4.2,.10],[-18.61,3.8,.067]]){
 const step=k.box(F,'#c5b39b',0,h/2,z,w,h,.46,'stone');step.userData.absoluteSurface=true;
}
k.box(F,'#bcb29b',0,.072,-22.2,7.14,.15,5.6,'stone');
for(const z of [-18,-7.7]){
 for(const x of [-6,6]){k.cyl(F,'#966441',x,2.42,z,.076,4.84,'wood');k.roundSolid(x,z,.09)}
 const cord=x=>4.75-.82*(1-x*x/36);
 for(let i=0;i<24;i++){
  const x=-6+i*.5,y=cord(x+.25);
  k.beam(F,'#705942',[x,cord(x),z],[x+.5,cord(x+.5),z],.014,'wood');
  const color=['#ce5041','#f7bb3b','#598eaa','#84aa68','#f4e7b9','#c16a84'][(i*5+Math.round(-z))%6];
  const flag=k.box(F,color,x+.25,y-.243,z,.42,.5,.035,'plain');
  flag.rotation.z=Math.atan(.0456*(x+.25));flag.rotation.x=.14*Math.sin(i*2);
 }
}
}
frontage('library',-21.8,-12,()=>{k.house(2.8,-10.8,5.4,3.8,'#ded7c0','#80927b','Biblioteca');const bookPorch=porch(2.8,-8.78,3.9,'#80917f');for(const dx of [-1,1]){k.box(bookPorch,C.cream,dx,.16,.38,.54,.25,.95,'stone');k.solid(2.8+dx,-8.40,.54,.95)}k.interact({x:2.3,z:-8,label:'Ler na biblioteca',type:'info',data:{text:'Caderno de campo: regue as plantações todos os dias, deixe caminhos livres e visite a montanha para encontrar materiais. A praia é um bom lugar para descansar.'},radius:1.8});});
frontage('rosaHouse',10,-12,()=>{k.house(11.25,-10.5,4.6,4,'#d4c7ab','#a98565','Casa da Rosa');for(const x of[9.5,10,11.5,12.62]){k.box(F,'#c7c1a7',x,.45,-7.35,.075,.9,.08,'wood');k.roundSolid(x,-7.35,.055)}for(const [a,b]of[[9.5,10],[11.5,12.62]]){k.box(F,'#c7c1a7',(a+b)/2,.56,-7.35,b-a,.09,.06,'wood');k.solid((a+b)/2,-7.35,b-a,.08)}for(const x of [8.25,13.9]){k.plant(x,-8,.7,'#c3a8b0');k.plant(x,-9.1,.8,'#d5c58a')}});
frontage('market',-13,0,()=>{k.house(-11,-2.4,5.3,4.1,'#d4c7ab','#a98565','Mercado');const market=porch(-10.9,-.20,5.55,'#8e9b77',true);for(const [x,z] of [[-1.7,.46],[1.4,.46]]){k.box(market,'#a28a5c',x,.34,z,.83,.68,.67,'wood');for(let i=0;i<5;i++)k.box(market,'#c4ac7d',x-.37+i*.18,.33,z+.35,.13,.59,.05,'wood');k.box(market,'#695a3d',x,.70,z,.73,.025,.57,'earth');for(let i=0;i<6;i++)k.ball(market,i%2?'#c79167':'#a4ab67',x-.25+(i%3)*.24,.77+Math.floor(i/3)*.06,z-.1+Math.floor(i/3)*.23,.10,.11,.10,'plain');k.solid(-10.9+x,-.20+z,.85,.69)}k.portal({x:-10.4,z:1,label:'Entrar no mercado',to:'market',spawn:[0,3],radius:1.7});});
frontage('inn',14,0,()=>{k.house(10,-1.95,5.6,4.5,'#d4c7ab','#9a7671','Pousada');porch(10,.38,5.5,'#9e878e');function cafeTable(x,z){k.cyl(F,C.timber,x,.39,z,.06,.75,'wood');k.cyl(F,'#c6b28d',x,.80,z,.46,.08,'wood');for(const dx of [-.70,.70]){k.box(F,'#b09a78',x+dx,.42,z,.39,.075,.39,'wood');for(const dz of [-.14,.14])k.box(F,C.dark,x+dx,.21,z+dz,.04,.42,.04,'plain');k.box(F,'#b09a78',x+dx,.63,z-.18,.39,.35,.05,'wood');k.solid(x+dx,z,.43,.55)}k.cyl(F,'#b9a38a',x,.89,z,.08,.14,'clay');k.plant(x,z,.12,'#c1a0ad');k.roundSolid(x,z,.5)}cafeTable(7.7,3.5);cafeTable(11,3.5);k.interact({x:9.5,z:2.1,label:'Pousada Girassol',type:'info',data:{text:'Pousada Girassol. O terraço é ponto de encontro dos moradores; os quartos ficam reservados aos viajantes que chegam pelo litoral.'},radius:1.7});});
frontage('clinic',-13,0,()=>{k.house(-10.2,9.9,4.8,3.9,'#ded7c0','#80927b','Clínica');k.box(F,'#ece5cb',-10.2,2.65,11.91,.18,.72,.065,'plain');k.box(F,'#ece5cb',-10.2,2.65,11.91,.62,.18,.07,'plain');for(let i=0;i<5;i++)k.plant(-13.3+i*.30,11.8,.40,i%2?'#b39db6':'#d2c790');k.interact({x:-10.7,z:12.5,label:'Clínica da Clara',type:'info',data:{text:'A clínica cuida dos moradores da vila. Água, alimento e descanso ajudam a manter a rotina na fazenda.'},radius:1.8});});
frontage('smithy',14,0,()=>{k.house(9.5,11,4.7,3.5,'#d4c7ab','#6e7b82','Ferraria');const smith=porch(13.1,10,2.4,'#707c7c');k.box(smith,'#8d8876',0,.43,.22,1.55,.86,.88,'stone');k.box(smith,'#423c32',0,.61,.70,.89,.48,.055,'plain');k.box(smith,'#c99268',0,.43,.73,.65,.12,.06,'plain');k.box(smith,'#bba58a',0,1.10,-.02,1.75,.16,1.15,'stone');k.box(smith,'#a2957d',0,2.25,-.12,.60,2.2,.55,'stone');k.box(smith,'#c0b49b',0,3.37,-.12,.75,.12,.72,'stone');k.box(smith,'#3a3c34',0,3.44,-.12,.46,.015,.44,'plain');k.solid(13.1,10.45,1.8,1.35);k.cyl(F,C.timber,11.8,.36,12.4,.35,.72,'bark');k.box(F,'#65716e',11.8,.82,12.4,.64,.20,.37,'plain');k.ball(F,'#65716e',12.16,.82,12.4,.33,.10,.12,'plain');k.box(F,'#515c59',11.8,.66,12.4,.23,.20,.27,'plain');k.solid(11.98,12.4,1.02,.55);k.interact({x:11.8,z:13.6,label:'Bancada da ferraria',type:'info',data:{text:'Ferraria do Miguel. A forja transforma pedra e madeira em ferramentas. O estoque de materiais vem da trilha da montanha.'},radius:1.7});});
if(!planned){
for(const [x,z,size] of [[-27,-22,.95],[-27,-5,.9],[29,-5,.95],[-29,16,.9],[29,17,.92],[8.5,-22,.9],[-7.2,-22,.84]])if(!onVillagePavement(x,z))k.tree(x,z,size);
for(const [x,z] of [[-29,-8],[30,-19],[-28,6],[30,16]])if(!onVillagePavement(x,z))k.rock(x,z,.5);
for(let i=0;i<16;i++)if(!onVillagePavement((i<8?-28.8:28.8)+(i%3)*.8,-7.5+(i%8)*3.7))k.plant((i<8?-28.8:28.8)+(i%3)*.8,-7.5+(i%8)*3.7,.52,i%3?'#9da878':'#c4a3ab');
const bellGeometry=new T.ConeGeometry(.09,.15,9,1,true);bellGeometry.userData.shared=true;for(const [x,z] of [[-26,4.1],[27,11.8],[7.7,-20.5],[-7.3,-21]]){const patch=new T.Group();patch.position.set(x,0,z);F.add(patch);k.plant(x,z,.65,'#8b9b6e');for(let i=0;i<3;i++){const a=i*2.4,bx=Math.cos(a)*.18,bz=Math.sin(a)*.18,h=.35+(i%2)*.09;k.beam(patch,'#819467',[0,.06,0],[bx,h,bz],.012,'plain');const bell=k.mesh(patch,bellGeometry,i%2?'#bf9db2':'#cdadba',bx+.035,h-.03,bz,1,1,1);bell.rotation.z=-.19;k.ball(patch,'#c5a3b4',bx+.035,h+.04,bz,.045,.035,.045)}}
}
function resident({name,text,x,z,shirt,hat=null,hair='#73604c',pace=0,phase=0}){
 if(planned){
  const id={Joana:'market',Rosa:'rosaHouse',Clara:'clinic',Miguel:'smithy'}[name];
  if(id){const [u,v]=site(id);x=u+1.9;z=v+3.65}
 }
 const g=new T.Group();g.position.set(x,0,z);D.add(g);const coat=k.ball(g,shirt,0,.61,0,.235,.30,.17,'fabric');k.cyl(g,'#62685c',0,.35,0,.17,.22,'fabric');const legs=[];for(const sx of [-1,1]){const leg=new T.Group();leg.position.set(sx*.10,.33,0);g.add(leg);legs.push(leg);k.cyl(leg,'#6f705e',0,-.105,0,.067,.22,'fabric');k.ball(leg,'#695646',0,-.245,.035,.085,.065,.135,'plain');const arm=k.cyl(g,shirt,sx*.25,.59,0,.065,.31,'fabric');arm.rotation.z=sx*.13;k.ball(g,'#d8b68c',sx*.27,.40,.025,.070,.075,.065,'plain')}k.cyl(g,'#d8b68c',0,.91,0,.074,.12,'plain');k.ball(g,'#e3c39b',0,1.10,.025,.215,.24,.20,'plain');k.ball(g,hair,0,1.23,-.025,.224,.15,.20,'plain');for(const sx of [-1,1]){k.ball(g,'#d8b68c',sx*.214,1.10,.025,.045,.067,.043,'plain');k.ball(g,'#3e4239',sx*.075,1.12,.206,.025,.040,.015,'plain')}k.ball(g,'#d1a785',0,1.04,.22,.035,.04,.032,'plain');if(hat){k.cyl(g,hat,0,1.37,0,.245,.11,'fabric');k.cyl(g,hat,0,1.31,.055,.28,.045,'fabric')}k.interact({x,z,label:'Conversar com '+name,type:'talk',data:{name,text},radius:1.6});const talk=k.interactions[k.interactions.length-1];k.animate((dt,time)=>{const wave=Math.sin(time*1.6+phase);coat.scale.y=.30+wave*.006;g.position.y=Math.sin(time*1.8+phase)*.008;if(pace){const t=time*.14+phase;g.position.x=x+Math.sin(t)*pace;g.position.z=z+Math.cos(t)*.45;g.rotation.y=Math.atan2(Math.cos(t)*pace,-Math.sin(t)*.45);legs[0].rotation.x=Math.sin(time*5+phase)*.32;legs[1].rotation.x=-legs[0].rotation.x;talk.x=g.position.x;talk.z=g.position.z}else g.rotation.y=.15+Math.sin(time*.31+phase)*.13});const id=pilotIdByName(name);if(id)bindPilot(k,id,g,state);}
resident({name:'Joana',text:'Bom dia! No meu mercado você encontra sementes para começar a plantação. Passe sempre para conversar.',x:-22.9,z:2.5,shirt:'#9caa84',hat:'#c6b788',hair:'#785342',phase:.4});resident({name:'Rosa',text:'Seja bem-vindo à Vila Santa Cruz. A rua a leste vai dar na praia. O pôr do sol de lá é lindo!',x:8.3,z:3.5,shirt:'#a08a9e',hair:'#746655',phase:2});resident({name:'Clara',text:'As ervas da montanha rendem um ótimo chá. E não esqueça de descansar depois de cuidar da fazenda.',x:-22.4,z:13.4,shirt:'#d3d7c5',hair:'#86745a',phase:1});resident({name:'Miguel',text:'Estou organizando a oficina. A montanha tem madeira e pedras, mas deixe espaço na mochila antes de explorar.',x:22.7,z:13.2,shirt:'#788b91',hat:'#8d8b75',hair:'#66594b',phase:3});resident({name:'Bento',text:'Gosto de caminhar pela vila. Os caminhos largos conectam a praça, a fazenda e as trilhas. Quer conhecer tudo? Siga as placas!',x:1.8,z:-4.6,shirt:'#bf9778',hair:'#685b48',pace:3.2,phase:.9});resident({name:'Lia',text:'A biblioteca guarda os cadernos da vila. Uma boa história combina com a música do coreto.',x:-17.2,z:-19.9,shirt:'#7b94a4',hair:'#80654d',phase:4});
k.sign(6.9,92.6,'ORLA · FAZENDA');
k.sign(planned?30.6:33.5,2.4,'PRAIA →');
k.sign(-29.8,-17.9,'← HARAS · LAGO');k.sign(31,11.8,'SERRA ↑');
k.portal({x:0,z:92.9,to:'farm',spawn:[22.3,-15],label:'Fazenda',radius:1.8,autoRadius:1.45});
k.portal({x:VILLAGE_BEACH.x,z:VILLAGE_BEACH.z,to:'beach',spawn:[-12,-11.2],label:'Praia',radius:1.85,autoRadius:1.55});
k.portal({x:VILLAGE_MOUNTAIN.x,z:VILLAGE_MOUNTAIN.z,to:'mountain',spawn:[10,13],label:'Montanha',radius:1.85,autoRadius:1.55});
if(planned){
 for(const [from,to,ids] of [
  ['farm','village',['joana','clara','miguel','lia','helena','cecilia']],
  ['mountain','village',['aurora','ravi']],
  ['beach','village',['emerson','bianca','monica','thomas']],
  ['beach','farm',['antonio','bento']]
 ])buildLaneHomes(k,state,{from,to,area:'village',lots:ids.map(id=>homeSites[id])});
}
addInteriorEntrances(k,'village');
if(planned)for(const p of k.portals){
 if(['library','inn','rosaHouse','clinic','chapel','smithy'].includes(p.to)){
  const [u,v]=shift(p.to);p.x+=u;p.z+=v;
 }
}
addNewResidents(k,'village',state);const photoSubjects=addMapFauna(k,'village');return k.finish({photoSubjects,id:'village',label:'Vila Santa Cruz',bounds:VILLAGE_BOUNDS,spawn:[0,-2.2],viewHeight:15,meadowBudget:planned?1150:undefined,groundHeight:planned?cityGrassBase:undefined,groundExclusion:(x,z)=>planned?(meadowOnCityPavement(x,z)||distanceToStream(x,z)<1.5):onVillagePavement(x,z)})}
