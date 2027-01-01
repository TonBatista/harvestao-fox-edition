// A single, GPU-side breeze and soft contact field for every grass patch.
// No per-leaf CPU animation, textures, physics bodies or colliders.
import * as T from './three.module.js';

export const GRASS_ACTORS=6;
export const grassUniforms={
 foxGrassTime:{value:0},
 foxGrassWind:{value:1},
 foxGrassSun:{value:1},
 foxGrassOrigin:{value:new T.Vector2()},
 foxGrassActors:{value:Array.from({length:GRASS_ACTORS},()=>new T.Vector4(0,0,0,0))}
};
// Wind speed is intentionally slow: broad moving bands, not a per-leaf wobble.
// Values in metres and radians/second. Shared with the numerical checks.
export const MEADOW_BREEZE=Object.freeze({base:.036,gust:.019,slow:.007,lateral:.004,
 primaryTime:.57,secondaryTime:.34,lateralTime:.41,
 primarySpace:.31,secondarySpace:.17,lateralSpace:.21});
// A soft-edged narrow wind front, passing once every ~17 seconds at a spot.
// Less than two metres wide, with slowly wandering contours across the meadow.
export const MEADOW_FRONT=Object.freeze({spacing:19.8,speed:1.17,crest:.20,edge:1.08,bend:.025,curve:.46,curve2:.24});
const smooth=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
export function sampleMeadowFront(x,z,time){
 const w=MEADOW_FRONT,forward=.84*x+.55*z,cross=-.55*x+.84*z;
 const phase=forward-w.speed*time+w.curve*Math.sin(cross*.19)+w.curve2*Math.sin(cross*.39+1.1);
 const d=Math.abs(((phase+w.spacing/2)%w.spacing+w.spacing)%w.spacing-w.spacing/2);
 return (1-smooth(w.crest,w.edge,d))*(.84+.16*Math.sin(cross*.24+time*.12));
}
export function sampleMeadowWind(x,z,time,strength=1,includeFront=true){
 const w=MEADOW_BREEZE,forward=.84*x+.55*z,cross=-.55*x+.84*z;
 const main=w.base+w.gust*Math.sin(w.primaryTime*time-w.primarySpace*forward)+w.slow*Math.sin(w.secondaryTime*time+w.secondarySpace*cross+1.4)+(includeFront?MEADOW_FRONT.bend*sampleMeadowFront(x,z,time):0);
 const side=w.lateral*Math.sin(w.lateralTime*time-w.lateralSpace*cross);
 return [(main*.84-side*.55)*strength,(main*.55+side*.84)*strength];
}
const wake=[new T.Vector2(),new T.Vector2()];let lastArea=null,lastPlayer=null,contactStrength=0,windStrength=1;
// A continuously following wake replaces discretely stamped footprints.
// It remains local, releases exponentially, and is reset on area transitions.
export function updateGrassMotion({time=0,dt=0,area='',enabled=true,wind=1,sun=1,origin=[0,0],player,others=[]}={}){
 const uniforms=grassUniforms,slots=uniforms.foxGrassActors.value,step=Math.max(0,Math.min(5,Number(dt)||0));
 const changed=area!==lastArea;
 uniforms.foxGrassTime.value=time;
 uniforms.foxGrassSun.value=enabled?Math.max(0,Math.min(1,sun)):0;
 uniforms.foxGrassOrigin.value.set(origin[0]||0,origin[1]||0);
 if(changed||!enabled){lastPlayer=null;contactStrength=0;lastArea=area;windStrength=enabled?Math.min(1.32,Math.max(0,wind)):0}
 if(enabled)windStrength+=(Math.min(1.32,Math.max(0,wind))-windStrength)*(1-Math.exp(-step*.65));
 uniforms.foxGrassWind.value=enabled?windStrength:0;
 for(const v of slots)v.set(0,0,0,0);
 if(!enabled||!player)return;
 const {x,z}=player;
 if(!Number.isFinite(x)||!Number.isFinite(z))return;
 const reset=!lastPlayer||Math.hypot(x-lastPlayer.x,z-lastPlayer.y)>3.5;
 if(reset){for(const p of wake)p.set(x,z);lastPlayer=new T.Vector2(x,z);contactStrength=0}
 const speed=step>0?Math.hypot(x-lastPlayer.x,z-lastPlayer.y)/step:0;
 const movement=Math.min(1,speed/1.65);
 contactStrength+=(movement-contactStrength)*(1-Math.exp(-step*(movement>contactStrength?8:3.1)));
 for(let i=0;i<wake.length;i++){
  const p=wake[i],follow=i===0?5.6:2.9,a=1-Math.exp(-step*follow);
  p.x+=(x-p.x)*a;p.y+=(z-p.y)*a;
  const lag=Math.hypot(p.x-x,p.y-z),fade=Math.min(1,lag/.46)*contactStrength;
  slots[i+1].set(p.x,p.y,(player.radius??.71)*.82,(i===0?.49:.29)*fade);
 }
 lastPlayer.set(x,z);
 slots[0].set(x,z,player.radius??.71,player.strength??1);
 let j=3;
 for(const p of others){
  if(j>=slots.length)break;
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.hypot(p.x-x,p.z-z)>13)continue;
  slots[j++].set(p.x,p.z,p.radius??.48,p.strength??.7);
 }
}
const motionTag=Symbol('grass motion');
export function grassMotion(material,{flower=false,baked=false}={}){
 if(!material||material[motionTag])return material;
 material[motionTag]=true;material.userData.grassMotion=true;material.userData.verge=true;
 const before=material.onBeforeCompile,key=material.customProgramCacheKey?.call(material)||'';
 material.customProgramCacheKey=()=>key+'|fox-meadow-motion-v3-'+(flower?'flower':baked?'baked':'ribbon');
 material.onBeforeCompile=function(shader,renderer){
  before?.call(this,shader,renderer);
  Object.assign(shader.uniforms,grassUniforms);
  shader.vertexShader=`
uniform float foxGrassTime;
uniform float foxGrassWind;
uniform vec2 foxGrassOrigin;
varying float vFoxGrassFront;
varying float vFoxGrassTip;
uniform vec4 foxGrassActors[${GRASS_ACTORS}];
`+shader.vertexShader.replace('#include <begin_vertex>',`
#include <begin_vertex>
#ifdef USE_INSTANCING
 mat4 grassTransform = modelMatrix * instanceMatrix;
#else
 mat4 grassTransform = modelMatrix;
#endif
 // The blade root is anchored. The upper segment bends more than the base.
 float grassFlex = ${flower?'clamp(position.y/.27,0.,1.)':'clamp(uv.y,0.,1.)'};
 vFoxGrassTip = ${flower?'0.':'smoothstep(.45,.98,grassFlex)'};
 grassFlex *= grassFlex;
 vec3 grassWorld = (grassTransform * vec4(position,1.)).xyz;
 mat3 grassBasis = mat3(grassTransform);
 float grassHeight = ${baked?'1.': 'clamp(length(grassBasis[1]),.04,1.45)'};
 // One directional low-frequency gust field. All leaves inside an
 // instance sample its root, so they respond as one flexible clump, not
 // as independently flickering vertices. Baked distant blades use a
 // similarly broad field (less than .1 rad of phase across each leaf).
 #ifdef USE_INSTANCING
 vec2 grassWindPosition = grassTransform[3].xz;
 #else
 vec2 grassWindPosition = grassWorld.xz;
 #endif
 grassWindPosition+=foxGrassOrigin;
 float grassForward=dot(grassWindPosition,vec2(.84,.55));
 float grassCross=dot(grassWindPosition,vec2(-.55,.84));
 float grassGust = ${MEADOW_BREEZE.base}+
   ${MEADOW_BREEZE.gust}*sin(foxGrassTime*${MEADOW_BREEZE.primaryTime}-grassForward*${MEADOW_BREEZE.primarySpace})+
   ${MEADOW_BREEZE.slow}*sin(foxGrassTime*${MEADOW_BREEZE.secondaryTime}+grassCross*${MEADOW_BREEZE.secondarySpace}+1.4);
 float grassRipple = ${MEADOW_BREEZE.lateral}*sin(foxGrassTime*${MEADOW_BREEZE.lateralTime}-grassCross*${MEADOW_BREEZE.lateralSpace});
 // Rare, spatially narrow front; continuous spatial phase across districts.
 float grassWavePhase=grassForward-foxGrassTime*${MEADOW_FRONT.speed}
   +${MEADOW_FRONT.curve}*sin(grassCross*.19)+${MEADOW_FRONT.curve2}*sin(grassCross*.39+1.1);
 float grassWaveDistance=abs(mod(grassWavePhase+${MEADOW_FRONT.spacing/2},${MEADOW_FRONT.spacing})-${MEADOW_FRONT.spacing/2});
 float grassFront=(1.-smoothstep(${MEADOW_FRONT.crest},${MEADOW_FRONT.edge},grassWaveDistance))*(.84+.16*sin(grassCross*.24+foxGrassTime*.12));
 vFoxGrassFront=grassFront*min(1.,foxGrassWind);
 vec2 grassPush = (vec2(.84,.55)*(grassGust+${MEADOW_FRONT.bend}*grassFront)+vec2(-.55,.84)*grassRipple)*foxGrassWind;
 vec2 grassContact=vec2(0.);
 float grassPress=0.,grassWeight=0.;
 for(int i=0;i<${GRASS_ACTORS};i++){
  vec4 actor=foxGrassActors[i];
  vec2 delta=grassWorld.xz-actor.xy;
  float d2=dot(delta,delta),r=max(actor.z,.001);
  if(actor.w>.001&&d2<r*r){
   float fall=1.-smoothstep(r*.18,r,sqrt(d2));
   float force=fall*actor.w;
   grassContact+=delta*inversesqrt(max(d2,.024))*force*.18;
   grassPress=max(grassPress,force);
   grassWeight+=force;
  }
 }
 // Overlapping wake/foot contacts must not stack into a violent kick.
 grassPush+=grassContact/max(1.,grassWeight);
 float pushSize=length(grassPush);grassPush*=min(1.,.26/max(pushSize,.0001));
 vec3 grassDelta=vec3(grassPush.x,-.095*grassPress,grassPush.y)*grassFlex*grassHeight;
 // Inverse of the rotation/non-uniform scale, so every instance bends in
 // the same world-space breeze even when it has a different yaw or is mowed.
 transformed+=vec3(
  dot(grassDelta,grassBasis[0])/max(dot(grassBasis[0],grassBasis[0]),.00001),
  dot(grassDelta,grassBasis[1])/max(dot(grassBasis[1],grassBasis[1]),.00001),
  dot(grassDelta,grassBasis[2])/max(dot(grassBasis[2],grassBasis[2]),.00001));
`);
  // Broad warm specular lobe from the same moving front, only on the
  // tips and only when the direct sun reaches the leaf. No emissive flash.
  if(!flower&&shader.fragmentShader.includes('#include <lights_fragment_end>')){
   shader.fragmentShader=`
uniform float foxGrassSun;
varying float vFoxGrassFront;
varying float vFoxGrassTip;
`+shader.fragmentShader.replace('#include <lights_fragment_end>',`
#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 float foxGlint=vFoxGrassFront*vFoxGrassTip*foxGrassSun;
 if(foxGlint>.0001){
  vec3 foxHalf=normalize(directionalLights[0].direction+normalize(vViewPosition));
  float foxLobe=.55+.45*pow(max(0.,dot(normal,foxHalf)),2.0);
  float foxLit=clamp(max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b))*2.8,0.,1.);
  // The sun catches the pale golden leaf tips as the wind front bends
  // their orientation. Widened lobe avoids fast point-like highlights.
  reflectedLight.directSpecular += min(directionalLights[0].color,vec3(3.0)) * vec3(.225,.174,.015) * foxGlint*foxLobe*foxLit;
 }
#endif
`);
  }
 };
 return material;
}
