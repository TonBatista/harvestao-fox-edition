import {grassPaint} from './ground-brush.js';
import * as T from './three.module.js';

export const PASTEL_TERRAIN=Object.freeze({
 turfTint:'#ddebdc',soilTint:'#efe0d7',pathTint:'#e5ceb8',
 grass:Object.freeze(['#779579','#8fa582','#a3b28b','#a9b791']),
 pebbles:Object.freeze(['#b39584','#d0af94','#a98d84','#d4b59f']),
 twig:Object.freeze(['#b08b72','#a58170','#bf9c80','#c4a68f']),
});
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(x,y,seed=0)=>{const a=Math.sin(x*127.1+y*311.7+seed*69.76)*43758.5453;return a-Math.floor(a)};
function periodic(u,v,f,seed){
 const x=u*f,y=v*f,ix=Math.floor(x),iy=Math.floor(y),t=smooth(x-ix,0,1),n=smooth(y-iy,0,1);
 const h=(X,Y)=>hash(((X%f)+f)%f,((Y%f)+f)%f,seed);
 return lerp(lerp(h(ix,iy),h(ix+1,iy),t),lerp(h(ix,iy+1),h(ix+1,iy+1),t),n);
}
function makeTexture(res,space,repeatX,repeatY,sample,detail=null){
 const c=document.createElement('canvas');c.width=c.height=res;
 const g=c.getContext('2d'),p=g.createImageData(res,res);
 for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  const j=(y*res+x)*4,col=sample(x/res,y/res,x,y);
  p.data[j]=col[0];p.data[j+1]=col[1];p.data[j+2]=col[2];p.data[j+3]=255;
 }

 g.putImageData(p,0,0);
 if(detail)paintNotes(g,res,detail);

 const map=new T.CanvasTexture(c);map.colorSpace=space;
 if(repeatX>1||repeatY>1){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY)}
 return map;
}
export function fieldEdgeAt(u,v){
 if(u<=0||v<=0||u>=1||v>=1)return 0;
 const jitter=.010*Math.sin(u*67+Math.cos(v*29))+.0075*Math.sin(v*54-u*27)+.0045*Math.cos(v*111+u*89);
 const distance=Math.min(u,1-u,v,1-v);
 return smooth(distance+jitter,.001,.050);
}
function pigments(u,v,x,y,turf){
 const large=periodic(u,v,5,turf?23:11),small=periodic(u,v,19,turf?41:17);
 const fine=periodic(u+v*.025,v,61,turf?29:15),grain=hash(x,y,turf?7:6);
 const stroke=periodic(u+.016*Math.sin(v*35),v,108,24);
 const hue=clamp(large*.54+small*.31+fine*.15,0,1);
 const a=turf?[69,111,74]:[143,105,83],b=turf?[137,169,115]:[213,170,137];
 const ridge=(fine-.5)*(turf?6:13)+(grain-.5)*(turf?7:8);
 const chip=small>.56&&stroke>.76?(turf?11:14):0;
 const cut=stroke<.19?-6:0;
 return a.map((c,i)=>lerp(c,b[i],hue)+ridge+chip+cut);
}
// The separated highlights follow each mark, like a dry brush over one flat pigment.
function paintNotes(g,res,turf){
 if(!g.bezierCurveTo||!g.fill||!g.stroke)return;
 const lawn=turf==='turf';
 const colors=lawn?['#d2dbac58','#a0b28d61','#68886c48','#edf0c249','#829b7758']:['#f8d2ae65','#d9a58475','#9b6c5a42','#f9dec347','#bc87705c'];
 for(let i=0;i<(lawn?525:430);i++){
  const x=hash(i,2,21)*res,y=hash(i,12,44)*res,l=(lawn?1.5:2.8)+hash(i,3,26)*(lawn?8.6:12),a=lawn?-1.28+(hash(i,13,12)-.5)*1.8:(hash(i,7,1)-.5)*1.15;
  const dx=l*Math.cos(a),dy=l*Math.sin(a),w=.42+hash(i,4,203)*(lawn?1.39:1.54);
  g.fillStyle=colors[i%colors.length];g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x+dx*.26-dy*.13,y+dy*.26+dx*.13,x+dx*.69,y+dy*.68,x+dx,y+dy);
  g.bezierCurveTo(x+dx*.67,y+dy*.72+w,x+dx*.32,y+dy*.31+w,x,y);
  g.fill();
  if(i%11!==3)continue;
  const q=lawn?1.2:1.61;
  g.strokeStyle=colors[2];g.lineWidth=.35;g.beginPath();g.moveTo(x+q,y+q);g.lineTo(x+dx*.62+q,y+dy*.62+q);g.stroke();
 }
}
const TERRAIN_PATCH=Symbol('harvestao world paint');
/**
 * Native terrain materials carry brush strokes plus two independent transformed
 * samples, blended by a continuous world-space patch. No per-tile meshes or visible
 * UV reset; a saved farm still has the exact same procedural color.
 */
export function applyPastelTerrain(material,kind='turf'){
 if(!material?.isMeshStandardMaterial)return material;
 const paint=kind==='soil'?1:kind==='path'?2:kind==='bed'?3:0;
 if(material[TERRAIN_PATCH]!=null)return material;
 material[TERRAIN_PATCH]=paint;
 const orig=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'/painted-meadow-v7-'+paint;
 material.onBeforeCompile=function(shader,renderer){
  orig?.call(this,shader,renderer);
  if(paint<=1)shader.uniforms.foxGrassInk={value:grassPaint()};
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 varying vec2 vHarvestWorldPaint;`).replace('#include <project_vertex>',`vHarvestWorldPaint = (modelMatrix * vec4(transformed,1.0)).xz;
 #include <project_vertex>`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vHarvestWorldPaint;
${paint<=1?'uniform sampler2D foxGrassInk;':''}
float harvestHash(vec2 x){vec3 p=fract(x.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float harvestWash(vec2 p){vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(harvestHash(i),harvestHash(i+vec2(1.0,0.0)),f.x),mix(harvestHash(i+vec2(0.0,1.0)),harvestHash(i+vec2(1.0,1.0)),f.x),f.y);}
`).replace('#include <map_fragment>',`
#ifdef USE_MAP
 vec2 inkWorld = vHarvestWorldPaint;
 float washA = harvestWash(inkWorld*.247 + 5.17);
 float washB = harvestWash(inkWorld*.376 - 8.79);
 float overpaint = harvestWash(inkWorld*.105 + vec2(11.43,21.77));
 vec2 pigmentWarp = vec2(washA,washB) * .26;
 vec4 firstPigment = texture2D(map, vMapUv + pigmentWarp);
 vec4 secondPigment = texture2D(map, vMapUv * vec2(.873,1.085) + vec2(.27,.59) - pigmentWarp*.7);
 vec4 paintedPigment = mix(firstPigment,secondPigment,.24+washA*.47);
 vec3 dryTint = ${paint===0?'vec3(.94,1.015,1.055)':'vec3(.89,.953,1.103)'};
 vec3 warmTint = ${paint===0?'vec3(1.08,1.04,.933)':'vec3(1.09,1.014,.918)'};
 paintedPigment.rgb *= mix(dryTint,warmTint,smoothstep(.12,.86,.60*washB+.40*overpaint)) * (.88+.12*washA+.12*overpaint);
 ${paint===1?`
 // The same paint flows between plots, with grass on either side of meandering farm lanes.
 float islands = harvestWash(inkWorld*.235+vec2(9.3,7.2));
 float drift = harvestWash(inkWorld*.078+vec2(8.8,3.8));
 float wornPath = 1.-smoothstep(.39,1.62,abs(inkWorld.y-1.1-1.34*sin(inkWorld.x*.287)));
 float grain = harvestWash(inkWorld*4.3);
 float blade = harvestWash(inkWorld*vec2(15.4,9.4)+grain*.48);
 float brushwork=harvestWash(vec2(inkWorld.x-inkWorld.y*.44,inkWorld.y)*vec2(40.,17.)+grain*1.8);
 float grassTip=smoothstep(.63,.92,brushwork)*smoothstep(.31,.74,grain);
 float onGrass = (.69+.31*smoothstep(.17,.66,islands*.74+drift*.26))*(1.-wornPath*.91);
 vec3 earth = mix(paintedPigment.rgb*vec3(.77,.76,.70),vec3(.224,.170,.122),.35);
 vec3 meadow = mix(vec3(.078,.172,.062),vec3(.202,.286,.113),.54*islands+.46*drift);
 meadow *= .78+.24*grain+.17*blade+.24*grassTip;
 meadow += vec3(.060,.053,.025)*smoothstep(.66,.91,blade)*smoothstep(.42,.71,grain);
 paintedPigment.rgb = mix(earth,meadow,onGrass);
 `:''}

 ${paint===0?`
 float mass=harvestWash(inkWorld*.421+5.9);
 float rake=harvestWash((inkWorld+vec2(inkWorld.y*.69,0.))*vec2(29.2,14.4));
 vec3 pigment=mix(vec3(.121,.217,.093),vec3(.190,.278,.126),smoothstep(.17,.85,mass));
 paintedPigment.rgb=mix(paintedPigment.rgb,pigment*(.85+.28*rake),.57);
 `:''}
 ${paint===3?`
 float mark = harvestWash(inkWorld * vec2(7.2,3.1));
 float streak = harvestWash(inkWorld * vec2(19.,3.5) + mark*.42);
 paintedPigment.rgb = mix(paintedPigment.rgb,paintedPigment.rgb*vec3(1.32,1.26,1.17),.23+.26*streak);
 `:''}
 ${paint<=1?`
 vec3 undergrowth=texture2D(foxGrassInk,inkWorld*.162+pigmentWarp*.22).rgb;
 vec3 tuftInk = clamp(undergrowth*2.0,vec3(.54),vec3(1.52));
 paintedPigment.rgb*=mix(vec3(1.),tuftInk,${paint===1?'onGrass*.85':'.89'});
 `:''}
 diffuseColor *= paintedPigment;
#endif
`);
 };
 material.needsUpdate=true;
 return material;
}
export function farmExteriorTextures(w,d){
 const soil=makeTexture(384,T.SRGBColorSpace,w/3.40,d/3.40,(u,v,x,y)=>pigments(u,v,x,y,false),'soil');
 const turf=makeTexture(384,T.SRGBColorSpace,24,24,(u,v,x,y)=>pigments(u,v,x,y,true),'turf');
 const edge=makeTexture(256,T.NoColorSpace,1,1,(u,v)=>{const z=fieldEdgeAt(u,v)*255;return[z,z,z]});
 const soilRelief=makeTexture(256,T.NoColorSpace,w/3.40,d/3.40,(u,v,x,y)=>{const z=periodic(u,v,13,11)*85+periodic(u,v,83,14)*50+hash(x,y,8)*20+54;return[z,z,z]});
 const turfRelief=makeTexture(192,T.NoColorSpace,24,24,(u,v)=>{const z=periodic(u,v,61,23)*95+70;return[z,z,z]});
 return {soil,turf,edge,soilRelief,turfRelief};
}
export function farmDaylight(minutes,weather){
 const morning=1-smooth(minutes,405,665),dusk=smooth(minutes,990,1210),rain=weather==='rain';
 return {morning,amber:rain?0:Math.max(morning*.22,dusk*.63),shadowReach:rain?0:.11+morning*.32,fill:rain?1.46:1.25,edge:rain?0:.61*(1-dusk),exposure:rain?1.09:1.065};
}
export function coopDaylight(minutes,weather){
 const soft=weather==='rain',day=smooth(minutes,345,540)*(1-smooth(minutes,1050,1260));
 return {exposure:1.045+.035*day,fill:1.01+.19*day,sun:.72+.76*day*(soft?.43:1),window:1.25+5.2*day*(soft?.38:1),rays:.025+.80*day*(soft?.34:1)};
}


// Native 3D border detail from the approved morning study. It never creates blockers,
// crops, pickup targets, or saved entities. Three reusable instanced calls cover all edges.
export function dressFarmReference(parent,{width,depth,centerX=0,centerZ=0}={}){
 if(!parent?.isObject3D||!Number.isFinite(width)||!Number.isFinite(depth)||width<2||depth<2)return null;
 if(parent.getObjectByName('farm-reference-edges'))return parent.getObjectByName('farm-reference-edges');
 const g=new T.Group(),gritSpec=[],grassSpec=[],twigSpec=[];
 g.name='farm-reference-edges';g.position.set(centerX,0,centerZ);
 const ringN=Math.max(4,Math.min(232,Math.round((width+depth)*6)));
 for(let i=0;i<ringN;i++){
  const side=i%4,across=(hash(i,side,19)-.5),inward=hash(i,side,40)*.62;
  const localX=side%2===0?width*across:(side===1?1:-1)*(width*.5-inward);
  const localZ=side%2!==0?depth*across:(side===0?-1:1)*(depth*.5-inward);
  const halo=(i%2===0?.19:.34)+hash(i,side,11)*.32,grain=hash(i,side,55),posX=side%2===0?localX:(side===1?1:-1)*(width*.5+halo),posZ=side%2!==0?localZ:(side===0?-1:1)*(depth*.5+halo);
  if(i%6!==0)grassSpec.push([posX,-.015,posZ,.53+grain*.66,hash(i,side,70)*6.283,grain]);
  const groundY=.035+.012*Math.sin(localX*7.1+localZ*8.3)+.009*Math.sin(localZ*14.3-localX*7)+.009*Math.sin(localX*2.9-localZ*3.7);
  if(i%3!==0)gritSpec.push([localX,groundY+.012,localZ,.63+grain*.69,hash(i,side,60)*6.283,grain]);
  if(i%11===0)twigSpec.push([posX,.009,posZ,.69+grain*.72,hash(i,side,75)*6.283,grain]);
 }
 const blade=new T.BufferGeometry(),points=[],faces=[];
 for(let i=0;i<4;i++){
  const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),base=points.length/3;
  const x=dx*.027,z=dz*.027,h=.073+.045*hash(i,7,2),w=.016;
  points.push(x-dz*w,0,z+dx*w,x+dz*w,0,z-dx*w,x+dx*.025-dz*w*.4,h*.56,z+dz*.025+dx*w*.4,x+dx*.025+dz*w*.4,h*.56,z+dz*.025-dx*w*.4,x+dx*.054,h,z+dz*.054);
  faces.push(base,base+1,base+3,base,base+3,base+2,base+2,base+3,base+4);
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(points,3));blade.setIndex(faces);blade.computeVertexNormals();
 const pebble=new T.IcosahedronGeometry(1,0);pebble.scale(.049,.022,.034);pebble.translate(0,-.004,0);
 // One forked low twig mesh, repeated only along the verge.
 const twig=new T.BufferGeometry(),tp=[],ti=[];
 for(const [sx,sz,ex,ez,r] of [[-.12,0,.13,.027,.018],[.018,.010,.076,.079,.012],[-.03,.002,-.07,-.059,.009]]){
  const dx=ex-sx,dz=ez-sz,l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,base=tp.length/3;
  for(let j=0;j<2;j++)for(let q=0;q<5;q++){
   const a=q/5*Math.PI*2,rr=r*(j?.72:1),v=Math.sin(a)*rr;
   tp.push((j?ex:sx)+nx*v,.009+Math.cos(a)*rr,(j?ez:sz)+nz*v);
  }
  for(let q=0;q<5;q++){const next=(q+1)%5;ti.push(base+q,base+next,base+next+5,base+q,base+next+5,base+q+5)}
 }
 twig.setAttribute('position',new T.Float32BufferAttribute(tp,3));twig.setIndex(ti);twig.computeVertexNormals();
 const dummy=new T.Object3D(),col=new T.Color();
 function inst(name,geo,spec,palette,kind){
  const m=new T.MeshStandardMaterial({color:'#fff8e9',roughness:.98,side:kind==='grass'?T.DoubleSide:T.FrontSide});m.userData.seasonSurface=kind;m.userData.noShadow=true;
  const inst=new T.InstancedMesh(geo,m,spec.length);inst.name=name;
  for(let i=0;i<spec.length;i++){
   const [x,y,z,scale,angle,pigment]=spec[i];
   dummy.position.set(x,y,z);dummy.scale.setScalar(scale);dummy.rotation.set(0,angle,0);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
   inst.setColorAt(i,col.set(palette[Math.floor(pigment*palette.length)]));
  }
  inst.castShadow=false;inst.receiveShadow=true;inst.computeBoundingSphere();g.add(inst);
 }
 inst('reference-field-boundary-grass',blade,grassSpec,PASTEL_TERRAIN.grass,'grass');
 inst('reference-field-boundary-grit',pebble,gritSpec,PASTEL_TERRAIN.pebbles,'soil');
 inst('reference-field-boundary-twigs',twig,twigSpec,PASTEL_TERRAIN.twig,'soil');
 parent.add(g);return g;
}

// Few pin-size ochre pollen points collect above oats at dawn; opaque walk space is untouched.
export function createFarmPastelMotes(parent,{width,depth,centerX=0,centerZ=0}={}){
 if(!parent?.isObject3D||!(width>2)||!(depth>2)||typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
 const ctx=canvas.getContext('2d');if(!ctx?.createRadialGradient)return null;
 const falloff=ctx.createRadialGradient(16,16,.3,16,16,15.6);
 for(const [x,c] of [[0,'rgba(255,245,207,.84)'],[.27,'rgba(255,242,194,.63)'],[.62,'rgba(255,228,172,.24)'],[1,'rgba(255,227,157,0)']])falloff.addColorStop(x,c);
 ctx.fillStyle=falloff;ctx.fillRect(0,0,32,32);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const g=new T.BufferGeometry(),count=24,xyz=new Float32Array(count*3);
 const pos=new T.BufferAttribute(xyz,3);pos.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pos);
 const m=new T.PointsMaterial({map,color:'#fff0c8',size:4.8,sizeAttenuation:false,transparent:true,depthWrite:false,opacity:.22});
 const points=new T.Points(g,m);points.name='farm-pastel-pollen';points.frustumCulled=false;points.renderOrder=2;parent.add(points);
 const update=(elapsed,minutes,weather,active=true)=>{
  const day=1-smooth(minutes,675,1010);points.visible=active&&weather!=='rain'&&minutes>310&&day>.06;
  if(!points.visible)return;
  m.opacity=.15+.19*day;
  for(let i=0;i<count;i++){
   const side=i%4,dir=hash(i,3,61),a=(hash(i,8,21)-.5)*.95,b=.31+hash(i,11,17)*.44;
   const edgeX=side%2===0?width*a:(side===1?1:-1)*(width/2+b),edgeZ=side%2!==0?depth*a:(side===0?-1:1)*(depth/2+b);
   const t=elapsed*(.14+dir*.13)+i*1.42;
   pos.setXYZ(i,centerX+edgeX+Math.cos(t)*.46,.37+dir*.69+.12*Math.sin(t*.73),centerZ+edgeZ+.30*Math.sin(t));
  }
  pos.needsUpdate=true;
 };
 update(0,390,'clear');return {points,update};
}
