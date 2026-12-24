import * as T from './three.module.js';
import {HORSE_MANES,HORSE_COATS,HORSE_HAIR_COLORS,horseAppearance} from './horse-appearance.js?v=0.61.24';
const palettes=new WeakMap(),prepared=new WeakSet();
function prepareHair(mesh){
 const g=mesh.geometry;if(prepared.has(g))return;prepared.add(g);
 const ids=mesh.skeleton.bones.map(b=>/^(crina|franja|cauda)/.test(b.name)),legs=mesh.skeleton.bones.map(b=>/^(canela_|casco_)/.test(b.name));
 const j=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight'),p=g.getAttribute('position'),mask=new Float32Array(j.count),feather=new Float32Array(j.count);
 for(let i=0;i<j.count;i++){let n=0,l=0;for(let k=0;k<4;k++){const a=j.array[i*4+k];if(ids[a])n+=w.array[i*4+k];if(legs[a])l+=w.array[i*4+k]}mask[i]=T.MathUtils.smoothstep(n,.01,.20);const y=p.getY(i);feather[i]=T.MathUtils.smoothstep(l,.1,.85)*T.MathUtils.smoothstep(y,.045,.12)*(1-T.MathUtils.smoothstep(y,.23,.40))}
 g.setAttribute('horseHair',new T.BufferAttribute(mask,1));g.setAttribute('horseFeather',new T.BufferAttribute(feather,1));
}
function palette(original,coat,hair,feet){
 const key=coat.id+'/'+hair.id+'/'+feet;let variants=palettes.get(original);if(!variants)palettes.set(original,variants=new Map());if(variants.has(key))return variants.get(key);
 const mat=original.clone(),body=new T.Color(coat.body||'#c58b53'),mane=new T.Color(hair.color||coat.hair||'#784829'),sock=new T.Color(coat.sock||'#b58458');
 mat.roughness=.88;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.horseCoat={value:body};shader.uniforms.horseMane={value:mane};shader.uniforms.horseSock={value:sock};
  shader.uniforms.horsePattern={value:coat.pattern||0};shader.uniforms.horseNatural={value:coat.id==='canela'?1:0};shader.uniforms.horseFeatherMix={value:feet==='peludas'?1:0};
  shader.vertexShader='attribute float horseHair; attribute float horseFeather; varying float vHorseHair; varying float vHorseFeather; varying vec3 vHorseRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHorseHair=horseHair;vHorseFeather=horseFeather;vHorseRest=position;');
  shader.fragmentShader=`uniform vec3 horseCoat; uniform vec3 horseMane; uniform vec3 horseSock; uniform float horsePattern; uniform float horseNatural; uniform float horseFeatherMix; varying float vHorseHair; varying float vHorseFeather; varying vec3 vHorseRest;
  // Broad broken directional strokes in rest coordinates: they move with the skin.
  float paintWave(vec3 p) {return sin(dot(p,vec3(14.,8.,19.))+1.5*sin(dot(p,vec3(9.,5.,-11.))))*.53+sin(dot(p,vec3(30.,13.,-24.))+.8*sin(p.y*21.))*.30+sin(dot(p,vec3(49.,23.,37.)))*.17;}
  float mark(vec2 p,vec2 center,vec2 scale,float warp){return length((p-center)/scale)+warp;}
  `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 tex=diffuseColor.rgb;vec3 p=vHorseRest;float ax=abs(p.x);
   float wave=paintWave(p);
   float lum=dot(tex,vec3(.2126,.7152,.0722));
   // Original UV eye paintings include the catchlights, not just the black pupils.
   float eyeArea=1.-smoothstep(.84,1.14,min(length((vMapUv-vec2(.3501,.1401))/vec2(.027,.026)),length((vMapUv-vec2(.6120,.8933))/vec2(.026,.026))));
   float sparkle=1.-smoothstep(.75,1.13,min(length((vMapUv-vec2(.3623,.1385))/vec2(.011,.013)),length((vMapUv-vec2(.6120,.8804))/vec2(.013,.010))));
   float eye=max(eyeArea*(1.-smoothstep(.065,.15,tex.r)),sparkle);
   // Hair region follows the old painted boundary, including fringe where skull weights overlap.

   float brown=1.-smoothstep(.19,.40,tex.r);
   float fringe=smoothstep(1.82,1.93,p.y)*smoothstep(.50,.68,p.z)*(1.-smoothstep(.33,.40,ax));
   float hairZone=max(smoothstep(.02,.72,vHorseHair),fringe);
   float fullFringe=smoothstep(1.98,2.10,p.y)*smoothstep(.62,.76,p.z)*(1.-smoothstep(.19,.31,ax));
   float hairMask=max(fullFringe,max(smoothstep(.36,.76,vHorseHair),smoothstep(.19,.77,brown)*smoothstep(.015,.21,hairZone)))*(1.-eye);
   float hairFlow=sin(p.x*39.+p.z*26.+2.7*sin(p.y*5.5+p.z*2.));
   float strands=.82+.22*smoothstep(-.74,.8,hairFlow)+.075*wave;
   float hairTone=clamp(.68+.36*sqrt(lum/.073),.62,1.17);
   vec3 manePaint=horseMane*hairTone*strands;
   manePaint=mix(manePaint,manePaint*vec3(1.09,1.04,.94),smoothstep(.1,.85,hairFlow)*.72);
   vec3 ivory=vec3(.78,.68,.53);
   float shade=clamp(.68+.35*sqrt(max(tex.r,0.)/.52),.69,1.13);
   float top=smoothstep(.65,1.65,p.y),warm=sin(p.z*2.4+p.y*2.8);
   vec3 bodyPaint=horseCoat*shade*(.90+.14*top+.040*warm+.12*wave);
   // Warm highlights and slightly cool shadows, rather than flat multiply.
   bodyPaint=mix(bodyPaint,bodyPaint*vec3(1.09,1.03,.95),top*.65);
   // Muzzle and stocking are anatomical and graded to retain the sculpted nostrils.
   float muzzle=smoothstep(.98,1.22,p.z)*(1.-smoothstep(1.64,1.9,p.y));
   float hoof=(1.-smoothstep(.09,.185,p.y))*(1.-hairMask);
   float stockings=(1.-smoothstep(.30,.48,p.y+.024*wave))*(1.-hoof);
   vec3 muzzlePaint=mix(horseCoat,ivory,.23)*clamp(.55+.55*sqrt(lum/.24),.55,1.10);
   bodyPaint=mix(bodyPaint,muzzlePaint,muzzle*.93);
   float rag=.045*wave+.055*sin(p.y*13.+p.z*8.);
   vec2 yz=vec2(p.z,p.y);
   if(horsePattern>.5&&horsePattern<1.5){
    // Large smooth tobiano markings: shoulder scarf, irregular rump blanket, two socks.
    float shoulder=mark(yz,vec2(.24+sign(p.x)*.10,1.24),vec2(.32,.60),rag);
    float rump=mark(yz,vec2(-.64+sign(p.x)*.11,1.40),vec2(.33,.43),-rag);
    float coatMark=1.-smoothstep(.94,1.06,min(shoulder,rump));
    coatMark*=1.-smoothstep(1.76,1.86,p.y)*smoothstep(.40,.65,p.z);
    float blaze=(1.-smoothstep(.075,.13,abs(p.x-.025*sin(p.y*9.))))*smoothstep(.91,1.06,p.z)*smoothstep(1.45,1.60,p.y);
    float sockMark=stockings*mix(.28,1.,smoothstep(-.12,.18,p.z*sign(p.x)));
    bodyPaint=mix(bodyPaint,ivory*shade*(.96+.035*wave),max(max(coatMark,blaze),sockMark));
   }else if(horsePattern>1.5&&horsePattern<2.5){
    float blanket=(1.-smoothstep(-.30,-.05,p.z+.055*wave))*smoothstep(.67,.91,p.y);
    // A small set of hand-placed irregular rosettes on the rump, not a tiled grid.
    vec2 q=vec2(p.z,p.y);
    float dots=min(min(mark(q,vec2(-.61,1.19),vec2(.09,.105),rag),mark(q,vec2(-.39,1.42),vec2(.07,.09),rag)),min(mark(q,vec2(-.70,1.53),vec2(.09,.072),rag),mark(q,vec2(-.56,1.37),vec2(.045,.06),rag)));
    dots=min(dots,mark(q,vec2(-.34,1.15),vec2(.048,.08),rag));
    float spot=1.-smoothstep(.77,1.10,dots);
    bodyPaint=mix(bodyPaint,mix(ivory*shade,horseCoat*shade*.72,spot),blanket);
   }else if(horsePattern>2.5){
    // Roan: broad silvery wisps across the barrel, darker head and legs.
    float barrel=smoothstep(.48,.86,p.y)*(1.-smoothstep(1.62,1.92,p.y))*(1.-smoothstep(.32,.68,p.z));
    float dapples=.13+.20*smoothstep(-.55,.74,wave);
    bodyPaint=mix(bodyPaint,ivory*shade,barrel*dapples);
   }else{
    bodyPaint=mix(bodyPaint,horseSock*shade,stockings*.44);
   }
   vec3 hoofPaint=mix(vec3(.095,.055,.038),horseSock*.44,.28)*(.82+.24*sqrt(lum/.09));
   bodyPaint=mix(bodyPaint,hoofPaint,hoof);
   float feather=vHorseFeather*horseFeatherMix*(1.-hoof*.78);
   bodyPaint=mix(bodyPaint,horseSock*shade*(.93+.075*sin(p.x*49.+p.z*31.+p.y*8.)+.035*wave),feather*.92);
   // Canela keeps her signature caramel colour and darker muzzle detailing.
   if(horseNatural>.5)bodyPaint=mix(bodyPaint,tex*(.96+.055*wave),.44*(1.-feather));
   diffuseColor.rgb=mix(mix(bodyPaint,manePaint,hairMask),tex,eye);
  `);
 };
 mat.customProgramCacheKey=()=> 'haras-pintura-v3';mat.needsUpdate=true;variants.set(key,mat);return mat;
}
export function horseLook(model){
 let mesh;model.traverse(o=>{if(o.isSkinnedMesh&&o.morphTargetInfluences?.length)mesh=o});
 if(!mesh)return ()=>{};prepareHair(mesh);const original=mesh.material;let last='';
 return appearance=>{
  const a=horseAppearance(appearance),key=Object.values(a).join('/');if(key===last)return;last=key;
  mesh.morphTargetInfluences.fill(0);
  const set=name=>{const i=mesh.morphTargetDictionary[name];if(Number.isInteger(i))mesh.morphTargetInfluences[i]=1};
  set(HORSE_MANES.find(x=>x.id===a.mane).morph);if(a.body==='ponei')set('Ponei');if(a.feet==='peludas')set('Patas_felpudas');
  mesh.material=palette(original,HORSE_COATS.find(x=>x.id===a.coat),HORSE_HAIR_COLORS.find(x=>x.id===a.hair),a.feet);
 };
}
