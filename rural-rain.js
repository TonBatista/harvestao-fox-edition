import * as T from './three.module.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export const isRainWeather=(weather,season)=>weather==='rain'&&season!==3;
export function rainAudioProfile(weather,season,indoors){
 if(!isRainWeather(weather,season))return {bed:0,cutoff:4200,texture:0};
 return indoors?{bed:.095,cutoff:490,texture:0}:{bed:.16,cutoff:4300,texture:.080};
}

// One depth-tested batch, with ordinary world-space perspective and no shadows.
// Only simulate the rain around the visible part of the scene.
export function createRuralRain(scene,{coarse=false,random=Math.random}={}){
 const count=coarse?210:360;
 const positions=new Float32Array(count*6);
 const attribute=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
 const geometry=new T.BufferGeometry().setAttribute('position',attribute);
 const material=new T.LineBasicMaterial({color:'#d2eaff',opacity:.46,transparent:true,depthWrite:false,toneMapped:false});
 const drops=new T.LineSegments(geometry,material);
 drops.visible=false;drops.frustumCulled=false;drops.name='rural-rain';
 scene.add(drops);
 const fall=new Float32Array(count),length=new Float32Array(count),ground=new Float32Array(count);
 let lastArea=null,span=0,initialized=false;
 const windX=1.75,windZ=.48;
 function spawn(i,center,halfWidth,bounds,heightAt,spreadHeight){
  const j=i*6;
  const x=clamp(center.x+(random()-.5)*2*halfWidth,bounds[0]-.25,bounds[1]+.25);
  const z=clamp(center.z+(random()-.5)*2*halfWidth,bounds[2]-.25,bounds[3]+.25);
  const y=heightAt(x,z);
  ground[i]=y+.06;
  positions[j]=x;positions[j+1]=y+(spreadHeight?random()*10:7.5+random()*3);positions[j+2]=z;
  fall[i]=12+random()*7; length[i]=.24+random()*.48;
 }
 function update(dt,{area=null,center={x:0,z:0},bounds=[-100,100,-100,100],heightAt=()=>0,indoors=false,weather,season,viewSpan=12}={}){
  if(indoors||!isRainWeather(weather,season)){drops.visible=false;initialized=false;return}
  const halfWidth=clamp(viewSpan*1.25,7,31),reset=!initialized||area!==lastArea||Math.abs(halfWidth-span)>3.5;
  const step=clamp(dt||0,0,.055);
  for(let i=0;i<count;i++){
   const j=i*6;
   if(reset)spawn(i,center,halfWidth,bounds,heightAt,true);
   else if(positions[j+1]<=ground[i]||Math.abs(positions[j]-center.x)>halfWidth*1.05||Math.abs(positions[j+2]-center.z)>halfWidth*1.05)spawn(i,center,halfWidth,bounds,heightAt,false);
   else{positions[j]+=windX*step;positions[j+1]-=fall[i]*step;positions[j+2]+=windZ*step}
   positions[j+3]=positions[j]-length[i]*windX/fall[i];
   positions[j+4]=positions[j+1]+length[i];
   positions[j+5]=positions[j+2]-length[i]*windZ/fall[i];
  }
  drops.visible=true;initialized=true;lastArea=area;span=halfWidth;
  attribute.needsUpdate=true;
 }
 return {update,drops,dispose(){scene.remove(drops);material.dispose();geometry.dispose()}};
}
