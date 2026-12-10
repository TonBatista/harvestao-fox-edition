import * as T from './three.module.js';
const coats={caramel:0,brown:1,black:2,blackWhite:3,whiteBlack:4};
export function carameloStudioMaterial(material,blink,mode){
 material.roughness=.74;material.name='Caramelo — pelagem, focinho e tecido';
 material.customProgramCacheKey=()=> 'caramelo-sculpt-paint-v6';
 material.onBeforeCompile=shader=>{
  shader.uniforms.petStudioCoat=mode;shader.uniforms.petLids=blink;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStudioBind,vStudioN;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvStudioBind=position;vStudioN=normal;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   uniform float petStudioCoat,petLids;
   varying vec3 vStudioBind,vStudioN;
   float softOval(vec2 p,vec2 center,vec2 radius,float edge){
    return 1.0-smoothstep(1.0-edge,1.0+edge,length((p-center)/radius));
   }
   `).replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=vStudioBind;vec3 n=normalize(vStudioN);
   float ax=abs(p.x);
   float f=smoothstep(.39,.53,p.z);
   float warmLift=smoothstep(.18,.96,p.y);
   vec3 ochre=mix(vec3(.48,.212,.068),vec3(.73,.363,.110),warmLift);
   vec3 ivory=mix(vec3(.65,.512,.327),vec3(.93,.794,.56),smoothstep(.045,.86,p.y));
   float stripe=(1.0-smoothstep(.062,.084,ax+.013*sin(p.y*19.0)))*f*smoothstep(.70,.87,p.y);
   float faceCream=smoothstep(.53,.639,p.z)*(1.0-smoothstep(.747+.25*max(0.0,p.z-.60),.816+.25*max(0.0,p.z-.60),p.y));
   float bib=(1.0-smoothstep(.106,.174,ax))*smoothstep(.12,.30,p.z)*smoothstep(.17,.28,p.y)*(1.0-smoothstep(.445,.515,p.y));
   float whiteFeet=(1.0-smoothstep(.112,.155,p.y+.017*sin(p.z*15.0)))*smoothstep(.056,.12,ax);
   float whiteTail=smoothstep(.639,.717,p.y)*smoothstep(.46,.59,-p.z);
   float creamMask=max(max(stripe,faceCream),max(max(bib,whiteFeet),whiteTail));
   vec3 fur=ochre;
   if(petStudioCoat>.5&&petStudioCoat<1.5)fur=mix(vec3(.21,.086,.041),vec3(.39,.19,.104),warmLift);
   if(petStudioCoat>1.5)fur=mix(vec3(.030,.024,.021),vec3(.064,.060,.059),warmLift);
   if(petStudioCoat>2.5&&petStudioCoat<3.5)creamMask=max(creamMask,.85*softOval(p.zy,vec2(.12,.334),vec2(.34,.13),.15)*(1.0-smoothstep(.12,.27,ax)));
   if(petStudioCoat>3.5)creamMask=max(creamMask,1.0-smoothstep(-.3,.47,sin(p.x*7.2+p.z*4.4)+.43*cos(12.0*p.y)));
   vec3 fiber=p*vec3(113.,93.,146.);
   float weave=sin(fiber.x+fiber.y*.8+sin(fiber.z*.27))*cos(fiber.z-fiber.y*.48);
   float broad=cos(p.y*37.0-p.z*26.0)*sin(ax*48.0+p.z*25.0);
   float tuftTint=(.013*weave+.017*broad)*(1.0-smoothstep(.14,.70,abs(n.y)));
   vec3 tone=mix(fur,ivory,creamMask)*(1.0+tuftTint);
   float collar=smoothstep(.433,.450,p.y)*(1.0-smoothstep(.480,.503,p.y))*smoothstep(.29,.401,p.z)*(1.0-smoothstep(.565,.600,p.z));
   float bow=smoothstep(.205,.245,p.x)*smoothstep(.230,.269,p.z)*(1.0-smoothstep(.535,.548,p.y))*smoothstep(.342,.368,p.y);
   tone=mix(tone,mix(vec3(.31,.025,.019),vec3(.71,.105,.067),smoothstep(.383,.53,p.y)),max(collar,bow));
   float gold=softOval(p.xy,vec2(0.,.431),vec2(.031,.036),.16)*smoothstep(.358,.455,p.z);
   tone=mix(tone,vec3(.83,.55,.145),gold);
   vec2 eyePos=vec2(ax,p.y);
   float eye=softOval(eyePos,vec2(.143,.858),vec2(.034,.053),.12)*f;
   float opaqueEye=eye*smoothstep(.22,.82,petLids);
   float amber=softOval(eyePos,vec2(.145,.850),vec2(.025,.038),.18)*opaqueEye;
   float irisWarm=(1.0-smoothstep(.825,.882,p.y));
   vec3 eyePigment=mix(vec3(.024,.015,.011),vec3(.229,.100,.040),amber*irisWarm*.79);
   eyePigment=mix(eyePigment,vec3(.026,.016,.010),softOval(eyePos,vec2(.142,.861),vec2(.013,.022),.16));
   tone=mix(tone,eyePigment,opaqueEye);
   float eyeSpark=softOval(vec2(abs(p.x+.006),p.y),vec2(.140,.875),vec2(.009,.013),.24)*f*opaqueEye;
   tone=mix(tone,vec3(.95,.870,.72),eyeSpark);
   float nose=softOval(p.xy,vec2(0.,.741),vec2(.114,.070),.105)*smoothstep(.741,.783,p.z);
   tone=mix(tone,vec3(.029,.021,.018)*(.58+.70*smoothstep(.706,.791,p.y)),nose);
   float nSpark=softOval(p.xy,vec2(-.042,.766),vec2(.033,.012),.35)*nose;
   tone=mix(tone,vec3(.50,.390,.287),nSpark*.89);
   float mouthCurve=.630+.33*ax*ax*9.0;
   float smile=(1.0-smoothstep(.0025,.0065,abs(p.y-mouthCurve)))*smoothstep(.003,.013,ax)*(1.0-smoothstep(.085,.134,ax))*smoothstep(.690,.733,p.z);
   tone=mix(tone,vec3(.29,.143,.078),smile*.67);
   diffuseColor.rgb=tone;
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.31,max(nose,opaqueEye));
   `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.19;');
 };
 return {onRender:()=>{},setCoat:c=>{mode.value=coats[c]||0}};
}
