// A single, GPU-side breeze and soft contact field for every grass patch.
// No per-leaf CPU animation, textures, physics bodies or colliders.
import * as T from './three.module.js';

export const GRASS_ACTORS=6;
export const grassUniforms={
 foxGrassTime:{value:0},
 foxGrassWind:{value:1},
 foxGrassActors:{value:Array.from({length:GRASS_ACTORS},()=>new T.Vector4(0,0,0,0))}
};
const prior=[];let lastArea=null;
// Reuse the two newest footfall locations and let them spring back smoothly.
// Teleport/region transitions cannot leave a wake in a different district.
export function updateGrassMotion({time=0,dt=0,area='',enabled=true,wind=1,player,others=[]}={}){
 const uniforms=grassUniforms,slots=uniforms.foxGrassActors.value;
 uniforms.foxGrassTime.value=time;uniforms.foxGrassWind.value=enabled?wind:0;
 if(area!==lastArea||!enabled){prior.length=0;lastArea=area}
 for(const v of slots)v.set(0,0,0,0);
 if(!enabled||!player)return;
 const {x,z}=player;
 if(!Number.isFinite(x)||!Number.isFinite(z))return;
 const newest=prior[0];
 if(newest&&Math.hypot(x-newest.x,z-newest.z)>3.5)prior.length=0;
 if(!prior.length||Math.hypot(x-prior[0].x,z-prior[0].z)>.23){
  prior.unshift({x,z,age:0});if(prior.length>3)prior.pop();
 }
 for(const p of prior)p.age+=dt;
 if(prior[0])prior[0].age=0;
 slots[0].set(x,z,player.radius??.71,player.strength??1);
 for(let i=1;i<=2;i++){
  const p=prior[i];if(!p||p.age>=1.2)continue;
  slots[i].set(p.x,p.z,(player.radius??.71)*.84,.64*Math.exp(-p.age*3.1));
 }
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
 material.customProgramCacheKey=()=>key+'|fox-meadow-motion-v1-'+(flower?'flower':baked?'baked':'ribbon');
 material.onBeforeCompile=function(shader,renderer){
  before?.call(this,shader,renderer);
  Object.assign(shader.uniforms,grassUniforms);
  shader.vertexShader=`
uniform float foxGrassTime;
uniform float foxGrassWind;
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
 grassFlex *= grassFlex;
 vec3 grassWorld = (grassTransform * vec4(position,1.)).xyz;
 mat3 grassBasis = mat3(grassTransform);
 float grassHeight = ${baked?'1.': 'clamp(length(grassBasis[1]),.04,1.45)'};
 // A coherent gust travels down the slope. Fine motion follows later.
 float grassPhase = grassWorld.x*.81+grassWorld.z*.59;
 float grassGust = .063*sin(foxGrassTime*1.87-grassPhase) +
                    .031*sin(foxGrassTime*3.13+grassWorld.z*.91+grassWorld.x*.39);
 float grassRipple = .021*sin(foxGrassTime*4.24-grassWorld.z*2.2+grassWorld.x*1.6);
 vec2 grassPush = vec2(.84,.55) * (.042+grassGust) + vec2(-.55,.84)*grassRipple;
 grassPush *= foxGrassWind;
 float grassPress = 0.;
 for(int i=0;i<${GRASS_ACTORS};i++){
  vec4 actor=foxGrassActors[i];
  vec2 delta=grassWorld.xz-actor.xy;
  float d2=dot(delta,delta),r=max(actor.z,.001);
  if(actor.w>.001&&d2<r*r){
   float fall=1.-smoothstep(r*.16,r,sqrt(d2));
   float force=fall*actor.w;
   grassPush+=delta*inversesqrt(max(d2,.012))*force*.31;
   grassPress=max(grassPress,force);
  }
 }
 float pushSize=length(grassPush);grassPush*=min(1.,.46/max(pushSize,.0001));
 vec3 grassDelta=vec3(grassPush.x,-.16*grassPress,grassPush.y)*grassFlex*grassHeight;
 // Inverse of the rotation/non-uniform scale, so every instance bends in
 // the same world-space breeze even when it has a different yaw or is mowed.
 transformed+=vec3(
  dot(grassDelta,grassBasis[0])/max(dot(grassBasis[0],grassBasis[0]),.00001),
  dot(grassDelta,grassBasis[1])/max(dot(grassBasis[1],grassBasis[1]),.00001),
  dot(grassDelta,grassBasis[2])/max(dot(grassBasis[2],grassBasis[2]),.00001));
`);
 };
 return material;
}
