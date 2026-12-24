import * as T from './three.module.js';
import {HORSE_MANES,HORSE_COATS,HORSE_HAIR_COLORS,horseAppearance} from './horse-appearance.js?v=0.61.23';
const palettes=new WeakMap(),prepared=new WeakSet();
function prepareHair(mesh){
 const g=mesh.geometry;if(prepared.has(g))return;prepared.add(g);
 const ids=mesh.skeleton.bones.map(b=>/^(crina|franja|cauda)/.test(b.name)),legs=mesh.skeleton.bones.map(b=>/^(canela_|casco_)/.test(b.name));
 const j=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight'),p=g.getAttribute('position'),mask=new Float32Array(j.count),feather=new Float32Array(j.count);
 for(let i=0;i<j.count;i++){let n=0,l=0;for(let k=0;k<4;k++){const a=j.array[i*4+k];if(ids[a])n+=w.array[i*4+k];if(legs[a])l+=w.array[i*4+k]}mask[i]=T.MathUtils.smoothstep(n,.018,.30);const y=p.getY(i);feather[i]=T.MathUtils.smoothstep(l,.1,.85)*T.MathUtils.smoothstep(y,.045,.12)*(1-T.MathUtils.smoothstep(y,.23,.40))}
 g.setAttribute('horseHair',new T.BufferAttribute(mask,1));g.setAttribute('horseFeather',new T.BufferAttribute(feather,1));
}
function palette(original,coat,hair,feet){
 if(coat.id==='canela'&&hair.id==='natural'&&feet==='lisas')return original;
 const key=coat.id+'/'+hair.id+'/'+feet;let variants=palettes.get(original);if(!variants)palettes.set(original,variants=new Map());if(variants.has(key))return variants.get(key);
 const mat=original.clone(),body=new T.Color(coat.body||'#c98944'),mane=new T.Color(hair.color||coat.hair||'#794024'),sock=new T.Color(coat.sock||'#b77844');
 mat.onBeforeCompile=shader=>{
  shader.uniforms.horseCoat={value:body};shader.uniforms.horseMane={value:mane};shader.uniforms.horseSock={value:sock};
  shader.uniforms.horsePattern={value:coat.pattern||0};shader.uniforms.horseCoatMix={value:coat.id==='canela'?0:1};shader.uniforms.horseManeMix={value:hair.id==='natural'&&coat.id==='canela'?0:1};shader.uniforms.horseFeatherMix={value:feet==='peludas'?1:0};
  shader.vertexShader='attribute float horseHair; attribute float horseFeather; varying float vHorseHair; varying float vHorseFeather; varying vec3 vHorseRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHorseHair=horseHair;vHorseFeather=horseFeather;vHorseRest=position;');
  shader.fragmentShader='uniform vec3 horseCoat; uniform vec3 horseMane; uniform vec3 horseSock; uniform float horsePattern; uniform float horseCoatMix; uniform float horseManeMix; uniform float horseFeatherMix; varying float vHorseHair; varying float vHorseFeather; varying vec3 vHorseRest;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 tex=diffuseColor.rgb;float lum=dot(tex,vec3(.2126,.7152,.0722));vec3 p=vHorseRest;
   float hairMask=smoothstep(.015,.76,vHorseHair);
   float tone=.36+1.33*sqrt(max(lum,0.));
   float painted=smoothstep(.024,.1,lum);vec3 ivory=vec3(.91,.80,.65)*tone;
   vec3 bodyPaint=horseCoat*tone;
   float band=sin(p.z*5.4+p.x*4.1+sin(p.y*7.1)*.85)+.57*sin(p.y*8.0-p.z*3.9)+.38*sin(p.x*12.3+p.z*8.1);
   float coatPatch=smoothstep(.0,.09,band);
   if(horsePattern>0.5&&horsePattern<1.5)bodyPaint=mix(bodyPaint,ivory,coatPatch*.98);
   if(horsePattern>1.5&&horsePattern<2.5){
    float rump=1.-smoothstep(-.45,.10,p.z);float dots=smoothstep(.46,.68,sin(p.z*31.+p.x*18.)*cos(p.y*26.-p.x*12.));
    bodyPaint=mix(bodyPaint,mix(ivory,horseCoat*tone*.42,dots),rump);
   }
   if(horsePattern>2.5){vec3 grain=floor(p*42.);float fleck=fract(sin(dot(grain,vec3(127.1,311.7,74.7)))*43758.5453);bodyPaint=mix(bodyPaint,ivory,.10+.14*smoothstep(.56,.96,fleck));}
   vec3 base=mix(tex,bodyPaint,painted*.97*horseCoatMix);
   float tuft=.93+.07*cos((p.x*85.+p.z*58.)+p.y*11.);base=mix(base,horseSock*tone*tuft,vHorseFeather*horseFeatherMix*.96);
   diffuseColor.rgb=mix(base,mix(tex,horseMane*tone,.98*horseManeMix),hairMask);
  `);
 };
 mat.customProgramCacheKey=()=> 'haras-pelagem-v2';mat.needsUpdate=true;variants.set(key,mat);return mat;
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
