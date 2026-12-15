export const FABRIC_IDS=['plain','plaid','wool','holiday'];
const fract=v=>v-Math.floor(v), line=(n,w)=>Math.abs(fract(n+.5)-.5)<w;
export function fabricSample(mode,x,y,z){
 const u=x+.21*z,grain=.985+.025*Math.cos(u*370+y*177)*Math.cos(y*280-u*131);
 if(mode===1){const a=line(u*8.4,.175),b=line(y*8.4,.175),pin=line((u+.046)*8.4,.032)||line((y+.046)*8.4,.032);
  return [(a&&b?.43:a||b?.64:1.06)*grain,pin?.39:0];}
 const knit=.86+.18*Math.cos((u*52+.25*Math.cos(y*120))*Math.PI*2)*Math.cos(y*124);
 if(mode===2){const rib=.91+.12*Math.cos(u*81);return [knit*rib*grain,0];}
 if(mode===3){
  const px=Math.floor(u*119),py=Math.floor(y*119),a=Math.abs(fract((px+9)/18)*18-9),b=Math.abs(fract((py+10)/20)*20-10);
  const snow=(a===0&&b<=5)||(b===0&&a<=5)||(a===b&&a<=4);
  const band=b===8||b===10||(b===7&&a%3===0);
  return [knit*grain, snow?.9:band?.54:0];
 }
 return [1,0];
}
export function fieldFabric(material){
 const uniform={value:0};material.userData.fabric=uniform;
 material.customProgramCacheKey=()=> 'field-fabric-v1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.fieldMode=uniform;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 fieldBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nfieldBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 fieldBind;
uniform int fieldMode;
float fLine(float v,float w){return 1.-step(w,abs(fract(v+.5)-.5));}`).replace('#include <map_fragment>',`#include <map_fragment>
 if(fieldMode!=0){
 float u=fieldBind.x+.21*fieldBind.z,y=fieldBind.y;
 float grain=.985+.025*cos(u*370.+y*177.)*cos(y*280.-u*131.);
 float tone=1.,accent=0.;
 if(fieldMode==1){
  float a=fLine(u*8.4,.175),b=fLine(y*8.4,.175);
  tone=mix(mix(1.06,.64,max(a,b)),.43,a*b);
  accent=.39*max(fLine((u+.046)*8.4,.032),fLine((y+.046)*8.4,.032));
 }else{
  tone=.86+.18*cos((u*52.+.25*cos(y*120.))*6.2831853)*cos(y*124.);
  if(fieldMode==2)tone*=.91+.12*cos(u*81.);
  else{
   float a=abs(mod(floor(u*119.)+9.,18.)-9.),b=abs(mod(floor(y*119.)+10.,20.)-10.);
   bool snow=(a==0.&&b<=5.)||(b==0.&&a<=5.)||(a==b&&a<=4.);
   bool band=b==8.||b==10.||(b==7.&&mod(a,3.)==0.);
   accent=snow?.90:band?.54:0.;
  }
 }
 diffuseColor.rgb=mix(diffuseColor.rgb*tone*grain,vec3(.86,.76,.60),accent);
 }`);
 };
}
