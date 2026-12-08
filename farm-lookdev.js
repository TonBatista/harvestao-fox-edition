import * as T from './three.module.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(x,y,seed=0)=>{const a=Math.sin(x*127.1+y*311.7+seed*69.76)*43758.5453;return a-Math.floor(a)};
function periodic(u,v,f,seed){
 const x=u*f,y=v*f,ix=Math.floor(x),iy=Math.floor(y),t=smooth(x-ix,0,1),n=smooth(y-iy,0,1);
 const h=(X,Y)=>hash(((X%f)+f)%f,((Y%f)+f)%f,seed);
 return lerp(lerp(h(ix,iy),h(ix+1,iy),t),lerp(h(ix,iy+1),h(ix+1,iy+1),t),n);
}
function makeTexture(res,space,repeatX,repeatY,sample){
 const c=document.createElement('canvas');c.width=c.height=res;
 const g=c.getContext('2d'),p=g.createImageData(res,res);
 for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  const j=(y*res+x)*4,col=sample(x/res,y/res,x,y);
  p.data[j]=col[0];p.data[j+1]=col[1];p.data[j+2]=col[2];p.data[j+3]=255;
 }
 g.putImageData(p,0,0);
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
 const a=turf?[71,101,43]:[127,78,47],b=turf?[158,175,83]:[216,157,97];
 const ridge=(fine-.5)*(turf?10:15)+(grain-.5)*(turf?13:11);
 const chip=small>.57&&stroke>.75?(turf?11:19):0;
 const cut=stroke<.20?-8:0;
 return a.map((c,i)=>lerp(c,b[i],hue)+ridge+chip+cut);
}
export function farmExteriorTextures(w,d){
 const soil=makeTexture(384,T.SRGBColorSpace,w/3.40,d/3.40,(u,v,x,y)=>pigments(u,v,x,y,false));
 const turf=makeTexture(384,T.SRGBColorSpace,24,24,(u,v,x,y)=>pigments(u,v,x,y,true));
 const edge=makeTexture(256,T.NoColorSpace,1,1,(u,v)=>{const z=fieldEdgeAt(u,v)*255;return[z,z,z]});
 const soilRelief=makeTexture(256,T.NoColorSpace,w/3.40,d/3.40,(u,v,x,y)=>{const z=periodic(u,v,13,11)*85+periodic(u,v,83,14)*50+hash(x,y,8)*20+54;return[z,z,z]});
 const turfRelief=makeTexture(192,T.NoColorSpace,24,24,(u,v)=>{const z=periodic(u,v,61,23)*95+70;return[z,z,z]});
 return {soil,turf,edge,soilRelief,turfRelief};
}
export function farmDaylight(minutes,weather){
 const morning=1-smooth(minutes,405,665),dusk=smooth(minutes,990,1210),rain=weather==='rain';
 return {morning,amber:rain?0:Math.max(morning*.63,dusk*.60),shadowReach:rain?0:morning*.61,fill:rain?1.12:1.11-.10*morning};
}
export function coopDaylight(minutes,weather){
 const soft=weather==='rain',day=smooth(minutes,345,540)*(1-smooth(minutes,1050,1260));
 return {exposure:.97,fill:.76+.14*day,sun:.69+.76*day*(soft?.43:1),window:1.25+5.2*day*(soft?.38:1),rays:.025+.80*day*(soft?.34:1)};
}


// Native 3D border detail from the approved morning study. It never creates blockers,
// crops, pickup targets, or saved entities. Two merged instanced calls cover all edges.
export function dressFarmReference(parent,{width,depth,centerX=0,centerZ=0}={}){
 if(!parent?.isObject3D||!Number.isFinite(width)||!Number.isFinite(depth)||width<2||depth<2)return null;
 if(parent.getObjectByName('farm-reference-edges'))return parent.getObjectByName('farm-reference-edges');
 const g=new T.Group(),gritSpec=[],grassSpec=[];
 g.name='farm-reference-edges';g.position.set(centerX,0,centerZ);
 const ringN=Math.max(4,Math.min(232,Math.round((width+depth)*6)));
 for(let i=0;i<ringN;i++){
  const side=i%4,across=(hash(i,side,19)-.5),inward=hash(i,side,40)*.62;
  const localX=side%2===0?width*across:(side===1?1:-1)*(width*.5-inward);
  const localZ=side%2!==0?depth*across:(side===0?-1:1)*(depth*.5-inward);
  const halo=(i%2===0?.19:.34)+hash(i,side,11)*.32,grain=hash(i,side,55),posX=side%2===0?localX:(side===1?1:-1)*(width*.5+halo),posZ=side%2!==0?localZ:(side===0?-1:1)*(depth*.5+halo);
  if(i%6!==0)grassSpec.push([posX,-.015,posZ,.53+grain*.66,hash(i,side,70)*6.283,grain]);
  if(i%3!==0)gritSpec.push([localX,.04,localZ,.56+grain*.52,hash(i,side,60)*6.283,grain]);
 }
 const blade=new T.BufferGeometry(),points=[],faces=[];
 for(let i=0;i<4;i++){
  const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),base=points.length/3;
  const x=dx*.023,z=dz*.023,h=.067+.033*hash(i,7,2),w=.013;
  points.push(x-dz*w,0,z+dx*w,x+dz*w,0,z-dx*w,x+dx*.025-dz*w*.4,h*.56,z+dz*.025+dx*w*.4,x+dx*.025+dz*w*.4,h*.56,z+dz*.025-dx*w*.4,x+dx*.054,h,z+dz*.054);
  faces.push(base,base+1,base+3,base,base+3,base+2,base+2,base+3,base+4);
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(points,3));blade.setIndex(faces);blade.computeVertexNormals();
 const pebble=new T.IcosahedronGeometry(1,0);pebble.scale(.052,.022,.032);pebble.translate(0,-.004,0);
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
 inst('reference-field-boundary-grass',blade,grassSpec,['#557437','#62843a','#6e8f45','#808f47'],'grass');
 inst('reference-field-boundary-grit',pebble,gritSpec,['#ba8c5e','#d09d68','#967653','#d8ae7e'],'soil');
 parent.add(g);return g;
}
