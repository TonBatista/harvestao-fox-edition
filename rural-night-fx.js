import {windowGlass} from './art-direction.js?v=0.61.0';
import {amberGlass} from './farm-homestead-art.js?v=0.61.0';
import * as T from './three.module.js';
import {ruralDayPhase,ease} from './rural-day-cycle.js?v=0.60.19';
const TAU=Math.PI*2,rgba=new Uint8Array(32*32*4);
for(let y=0;y<32;y++)for(let x=0;x<32;x++){
 const r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5), i=(y*32+x)*4;
 rgba[i]=rgba[i+1]=rgba[i+2]=255;rgba[i+3]=Math.round(255*Math.max(0,1-r)**2.7);
}
const glow=new T.DataTexture(rgba,32,32);glow.magFilter=T.LinearFilter;glow.minFilter=T.LinearFilter;glow.needsUpdate=true;
const postGeo=new T.CylinderGeometry(.043,.058,1.54,8),roofGeo=new T.ConeGeometry(.23,.16,4),baseGeo=new T.BoxGeometry(.31,.052,.31),bulbGeo=new T.BoxGeometry(.24,.29,.22),iron=new T.MeshStandardMaterial({color:'#584139',roughness:.92});
function sprite(color,opacity,glowing=true){
 return new T.Sprite(new T.SpriteMaterial({color,map:glow,opacity,transparent:true,depthWrite:false,toneMapped:false,...glowing&&{blending:T.AdditiveBlending}}));
}
export function createScenicLantern(parent,{x=0,y=0,z=0}={}){
 const g=new T.Group(), make=(geo,mat,h)=>{const m=new T.Mesh(geo,mat);m.position.y=h;g.add(m);return m;};
 g.name='night-detail-lantern';g.position.set(x,y,z);
 make(postGeo,iron,.77);make(baseGeo,iron,1.53);
 const roof=make(roofGeo,iron,1.89);roof.rotation.y=Math.PI*.25;
 const bulb=new T.MeshStandardMaterial({color:'#d2a16f',emissive:'#ff9b48',emissiveIntensity:0,roughness:.66});
 make(bulbGeo,bulb,1.69);g.userData.nightLamp={height:1.69,material:bulb};parent.add(g);return g;
}
const color=hex=>new T.Color(hex);
const tint={gold:color('#ffb16f'),moon:color('#a293e2'),sky:color('#382e62'),nightBounce:color('#7566a1'),violet:color('#b0a0ee'),twilight:color('#bb7f83'),daybreakSky:color('#edb593'),daybreakFill:color('#ffd7ac'),roomSky:color('#d4b7a6'),roomBounce:color('#9b6b52'),roomKey:color('#ffb96e')};
export function applyRuralLighting({minutes,weather,indoors,sun,ambient,background}){
 const p=ruralDayPhase(minutes),clear=weather==='rain'?.19:1,amber=p.amber*clear,morning=p.sunrise*clear;
 if(indoors){
  ambient.color.lerp(tint.roomSky,.32*p.night);ambient.groundColor.lerp(tint.roomBounce,.56*p.night);
  ambient.intensity*=1-.26*p.night;sun.intensity*=1-.42*p.night;sun.color.lerp(tint.roomKey,.69*p.night);
 }else{
  sun.intensity*=(1-.90*p.night)*(1+.09*morning);
  ambient.intensity*=(1-.39*p.night)*(1+.06*morning);
  ambient.color.lerp(tint.daybreakFill,.25*morning).lerp(tint.violet,.73*p.night);
  ambient.groundColor.lerp(tint.nightBounce,.73*p.night);
  sun.color.lerp(tint.gold,.65*amber).lerp(tint.moon,p.night*.92);
  background.lerp(tint.twilight,Math.max(0,amber-morning)*.42).lerp(tint.daybreakSky,.48*morning).lerp(tint.sky,p.night*.95);
 }
 return p;
}
export function createRuralNightEffects(scene,random=Math.random){
 const lights=Array.from({length:3},()=>new T.PointLight('#ffae60',0,8,2));
 const halos=lights.map(l=>{l.add(sprite('#ffc687',.14));l.children[0].scale.setScalar(.8);scene.add(l);return l.children[0];});
 // Um disco aditivo por luz próxima, sem novas luzes ou mapas de sombra.
 const pools=lights.map(()=>{
  const m=new T.Mesh(new T.PlaneGeometry(7.8,7.8,8,8).rotateX(-Math.PI/2),
   new T.MeshBasicMaterial({map:glow,color:'#ffaf50',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  m.visible=false;scene.add(m);return m;
 });
 const moths=Array.from({length:9},()=>{const s=sprite('#fff1b0',.28);scene.add(s);return s;});
 const flies=Array.from({length:14},()=>{const s=sprite('#d8ed89',0);scene.add(s);return {s,end:0,next:0};});
 let lamps=[],root=null,sceneId='',clock=0;
 const v=new T.Vector3(),phaseByIndex=flies.map(()=>random()*TAU);
 function scan(regionRoot,id){
  for(const {node,material} of lamps)if(material)material.emissiveIntensity=node.userData.nightLamp.base??0;
  root=regionRoot;sceneId=id;lamps=[];
  root?.updateMatrixWorld(true);
  root?.traverse(node=>{const lamp=node.userData.nightLamp;if(lamp)lamps.push({node,material:lamp.material,at:new T.Vector3()});});
  for(const item of flies){item.end=0;item.next=clock+2+random()*10;item.s.visible=false;}
 }
 function update(dt,{phase,regionRoot,id,player,indoors,weather,season,bounds,heightAt}){
  // Luz de dentro mais avermelhada. O relógio pode ultrapassar 1440.
  const windows=phase.lamps*(phase.t<400?1-ease(phase.t,10,80):1);
  for(const glass of [windowGlass,amberGlass]){
   glass.emissive.set('#ff8841');glass.emissiveIntensity=.08+windows*1.52;
  }
  clock+=Math.min(.12,Math.max(0,dt));
  if(root!==regionRoot||sceneId!==id)scan(regionRoot,id);
  for(const lamp of lamps){const {node,at,material}=lamp,config=node.userData.nightLamp;
   node.localToWorld(at.set(0,config.height,0));
   if(material)material.emissiveIntensity=(config.base??0)+phase.lamps*(1.82+.07*Math.sin(clock*2.7+at.x));
   lamp.d=Math.hypot(at.x-player.x,at.z-player.z);
  }
  lamps.sort((a,b)=>a.d-b.d);
  for(let j=0;j<lights.length;j++){
   const l=lights[j],lamp=lamps[j];
   l.visible=!!lamp&&lamp.d<21&&phase.lamps>.016;
   const pool=pools[j];pool.visible=l.visible&&!indoors;
   if(!l.visible)continue;
   if(pool.visible){
    const {x,z}=lamp.at;
    if(pool.userData.lamp!==lamp||pool.position.x!==x||pool.position.z!==z){
     pool.userData.lamp=lamp;pool.position.set(x,0,z);
     const points=pool.geometry.attributes.position;
     for(let i=0;i<points.count;i++){
      const y=heightAt?.(x+points.getX(i),z+points.getZ(i))||0;
      points.setY(i,y+.082);
     }
     points.needsUpdate=true;pool.geometry.computeBoundingSphere();
    }
    pool.material.opacity=phase.lamps*.76*(1-ease(lamp.d,13,21));
   }
   l.position.copy(lamp.at);l.intensity=phase.lamps*(indoors?4.25:13.8)*(.94+.06*Math.sin(clock*2.8+j))* (1-ease(lamp.d,13,21));
   halos[j].material.opacity=phase.lamps*.48;halos[j].scale.setScalar(1.65+Math.sin(clock*1.9+j)*.075);
  }
  moths.forEach((s,i)=>{const l=lights[Math.floor(i/3)];s.visible=l.visible&&phase.lamps>.19&&weather!=='rain';if(!s.visible)return;
   const a=clock*(2.3+.37*i)+i*2.48,r=.29+.17*Math.sin(clock*1.72+i);
   s.position.set(l.position.x+Math.sin(a)*r,l.position.y+Math.cos(a*1.49)*.21,l.position.z+Math.cos(a)*r);
   s.scale.setScalar(.21+.049*Math.sin(clock*22+i));s.material.opacity=phase.lamps*.95;
  });
  const allow=!indoors&&phase.night>.14&&weather!=='rain'&&season!==3&&id!=='beach';
  flies.forEach((item,i)=>{
   const {s}=item;s.visible=false;if(!allow)return;
   if(clock>=item.next&&clock>=item.end){
    const a=random()*TAU,r=2.5+random()*7, x=player.x+Math.sin(a)*r,z=player.z+Math.cos(a)*r,d=2.1+random()*4.6;
    item.x=bounds?Math.min(bounds[1]-.6,Math.max(bounds[0]+.6,x)):x;item.z=bounds?Math.min(bounds[3]-.6,Math.max(bounds[2]+.6,z)):z;
    item.y=(heightAt?.(item.x,item.z)||0)+.36+random()*1.18;
    item.begin=clock;item.end=clock+d;item.next=clock+d+4+random()*11;
   }
   if(clock<item.end){
    const p=clock-item.begin,a=p*(1.2+i*.09)+phaseByIndex[i],blink=Math.pow(.5+.5*Math.sin(a*3.1),3);
    s.visible=true;s.position.copy(v.set(item.x+Math.sin(a)*(.31+i*.028),item.y+Math.cos(a*.8)*.24,item.z+Math.sin(a*1.4)*.42));s.scale.setScalar(.17+.105*blink);
    s.material.opacity=phase.night*blink*.85*ease(p,0,.9)*(1-ease(clock,item.end-.85,item.end));
   }
  });
 }
 return {update};
}
