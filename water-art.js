import {surveyActive} from './survey7.js';
import * as T from './three.module.js';

// Uma textura periódica de 64 KiB compartilhada por todos os distritos.
// R: cristas entre células. G/B: distorções suaves independentes.
function ripples(){
 const size=128,bytes=new Uint8Array(size*size*4);
 const seed=(x,y)=>{const n=Math.sin(((x+8)%8)*71+((y+8)%8)*131)*4831;return n-Math.floor(n)};
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=i/16,y=j/16,k=(j*size+i)*4;
  let a=8,b=8;
  for(let v=Math.floor(y)-1;v<=Math.floor(y)+1;v++)for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){
   const dx=x-u-.1-.8*seed(u,v),dy=y-v-.1-.8*seed(v,u+3),r=dx*dx+dy*dy;
   if(r<a){b=a;a=r}else if(r<b)b=r;
  }
  bytes[k]=255*Math.exp(-8*(Math.sqrt(b)-Math.sqrt(a)));
  bytes[k+1]=128+62*Math.sin(x*Math.PI*.75+y*Math.PI*.5)+55*Math.sin(y*Math.PI*1.25);
  bytes[k+2]=128+68*Math.cos(y*Math.PI*.75-x*Math.PI*.25)+54*Math.sin(x*Math.PI);
  bytes[k+3]=255;
 }
 const map=new T.DataTexture(bytes,size,size);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.needsUpdate=true;return map;
}
let field;
const clock={value:0};
export function waterClock(time){clock.value=time}

// O píer e a costa usam a mesma origem, mesmo quando o mapa troca de raiz.
// O perfil da margem é calculado por vértice, não por fragmento.
const coastVertex=`
 vec2 q=waterPos.xz;
 float phase=q.y${surveyActive?'-66.*smoothstep(6.,48.,q.y)':''};
 float east=q.x-1.3-sin(phase*.19)*1.05-cos(phase*.36)*.42
  -32.*(1.-smoothstep(-51.,-16.,q.y))+19.*smoothstep(${surveyActive?"81.,104.":"73.,102."},q.y);
 float south=q.y-109.-5.*sin((q.x+110.)*.046)-2.*cos((q.x+110.)*.11);
 waterUV.x=max(east,south);
`;
// The fishing pier and its skiff are present only in the beach district.
// The continuous coast uses a similar water coordinate system but must not
// inherit this local silhouette when the beach site is translated.
const pierDetail=`
 if(p.x>0.&&p.x<14.&&p.y>1.&&p.y<12.){
  vec2 peg=vec2(1.+1.5*clamp(floor((p.x-1.)/1.5+.5),0.,7.),p.y<5.?3.5:6.5);
  float post=length(p-peg+bend*.082);
  vec2 boat=mat2(.9968,-.0799,.0799,.9968)*(p-vec2(8.3,8.3));
  float hull=length((boat+bend*.16)/vec2(2.98,1.23));
  vec2 deck=abs(p-vec2(6.,5.))-vec2(5.9,1.44);
  shade=max(1.-smoothstep(.0,.84,max(deck.x,deck.y)),1.-smoothstep(.92,1.65,hull));
  sea*=mix(vec3(1.),vec3(.33,.46,.65),shade*.88);
  lip=min(min(lip,abs(post-.16)*1.5),abs(hull-.985)*2.1);
  foam=.43*(1.-smoothstep(.025,.13,abs(post-.17)))*smoothstep(.24,.62,bed.g);
 }
`;
const ocean=pier=>`
 float shore=waterUV.x;
 vec3 drift=texture2D(waterField,p*.123+vec2(.017,-.024)*t).rgb;
 vec2 bend=drift.gb-.5;
 vec3 bed=texture2D(waterField,p*vec2(.141,.181)+bend*.084+vec2(-.019,.013)*t).rgb;
 float depth=max(0.,shore+.47*bend.x+.21*bend.y);
 vec3 sand=mix(vec3(.66,.51,.265),vec3(.046,.59,.57),smoothstep(-.3,2.6,depth));
 vec3 sea=mix(sand,vec3(.016,.228,.47),smoothstep(1.,10.8,depth));
 float focus=bed.r*(.55+.64*drift.g)+.32*drift.r;
 sea+=vec3(.25,.55,.48)*focus*exp(-.18*depth)*smoothstep(0.,.9,depth);
 sea*=.88+.24*bed.b;
 float lip=abs(shore-.14-.14*sin(p.y*2.1-t)-.28*bend.x);
 float lace=smoothstep(.42,.89,.48*bed.g+.52*drift.b+bed.r*.39);
 float shade=0.,foam=0.;
 ${pier?pierDetail:''}
 foam+=(1.-smoothstep(.005,.17,lip))*(.12+.82*lace);
 sea=mix(sea,vec3(.78,.96,.93),foam);
 vec3 crest=texture2D(waterField,p*vec2(.235,.53)+bend*.055+vec2(.033,.048)*t).rgb;
 float flash=smoothstep(.78,.94,crest.g)*smoothstep(.55,.92,crest.b)*smoothstep(.38,.88,drift.g*bed.b+drift.r*.6);
 diffuseColor.rgb=sea+vec3(.84,.98,1.)*flash*(1.-.72*shade);
`;
const lake=`
 vec3 wave=texture2D(waterField,p*.084+vec2(-.008,.006)*t).rgb;
 vec3 bed=texture2D(waterField,p*.166+.07*wave.gb+vec2(.005,-.008)*t).rgb;
 float depth=max(0.,min(waterUV.x,waterUV.y)+.37*(wave.g-.5));
 vec3 pool=mix(vec3(.32,.57,.39),vec3(.055,.42,.39),smoothstep(.0,2.8,depth));
 pool=mix(pool,vec3(.023,.198,.275),smoothstep(1.,10.,depth));
 pool+=vec3(.22,.34,.25)*bed.r*exp(-.32*depth)+vec3(.13,.24,.25)*smoothstep(.76,.98,wave.b)*bed.g;
 diffuseColor.rgb=mix(pool*(.91+.18*wave.g),vec3(.73,.85,.68),(1.-smoothstep(.02,.27,depth))*(.15+.47*bed.r));
`;
// U de -1 a 1 entre margens. V cresce no sentido do leito, inclusive
// depois das curvas. A fase V - velocidade * tempo viaja a jusante.
const river=`
 float u=waterUV.x,v=waterUV.y;
 vec3 waves=texture2D(waterField,vec2(u*.59,(v-t*1.25)*.091)).rgb;
 vec3 bed=texture2D(waterField,vec2(u*.43,v*.13)+waves.gb*.063).rgb;
 float bank=smoothstep(.56,1.04,abs(u)+.12*(bed.b-.5));
 vec3 channel=mix(vec3(.024,.295,.345),vec3(.21,.55,.44),bank);
 channel+=vec3(.19,.35,.29)*bed.r*(.22+bank)+vec3(.17,.3,.29)*waves.r;
 float eddy=smoothstep(.36,.91,waves.g+.27*bed.r);
 float froth=bank*eddy*(.21+.68*waves.r)+.18*smoothstep(.75,.99,waves.b)*waves.g;
 diffuseColor.rgb=mix(channel,vec3(.8,.96,.88),froth);
`;
const falls=`
 vec3 jet=texture2D(waterField,vec2(waterPos.x*.75,waterPos.y*.086+t*.37)).rgb;
 vec3 mist=texture2D(waterField,vec2(waterPos.x*1.28,waterPos.y*.14+t*.52)+jet.gb*.041).rgb;
 float impact=1.-smoothstep(2.8,3.66,waterPos.y);
 float streak=smoothstep(.24,.95,.58*jet.g+.42*mist.b+jet.r*.47);
 diffuseColor.rgb=mix(vec3(.064,.48,.57),vec3(.77,.97,1.),.18+.58*streak+.22*impact);
`;
const pool=`
 vec3 ripple=texture2D(waterField,p*.32-vec2(.01,t*.15)).rgb;
 float dist=length((p-vec2(-6.,-11.29))*vec2(.57,1.));
 float bubbles=1.-smoothstep(.35,1.86,dist+ripple.g*.32);
 diffuseColor.rgb=mix(vec3(.037,.35,.38)+.19*ripple.r,vec3(.85,1.,.97),bubbles*(.44+.54*ripple.b));
`;
const programs={sea:ocean(true),coast:ocean(false),lake,river,fall:falls,pool};
export function waterMaterial(k,color,mode='river'){
 const m=new T.MeshStandardMaterial({color,roughness:.38,metalness:.025,side:T.DoubleSide});
 m.userData.regionOwned=true;m.userData.seasonSurface='water';
 m.customProgramCacheKey=()=> 'vale-water-629-'+mode;
 m.onBeforeCompile=s=>{
  s.uniforms.waterField={value:field??=ripples()};s.uniforms.waterTime=clock;
  const vars='varying vec3 waterPos; varying vec2 waterUV;\n';
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   waterPos=position${mode==='coast'?'-vec3(110.,0.,24.)':''};waterUV=uv;
   ${mode==='sea'&&surveyActive?'waterPos.z+=66.;':''}
   ${mode==='sea'||mode==='coast'?coastVertex:''}`);
  s.fragmentShader=vars+'uniform sampler2D waterField; uniform float waterTime;\n'+s.fragmentShader.replace('#include <color_fragment>',
    'vec2 p=waterPos.xz; '+(mode==='sea'&&surveyActive?'p.y-=66.;':'')+'float t=waterTime;\n'+programs[mode]);
 };
 return m;
}
