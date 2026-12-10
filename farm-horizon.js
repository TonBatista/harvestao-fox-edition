import * as T from './three.module.js';

const borders=Object.freeze({north:-26,east:26,south:26,west:-22});
const smooth=T.MathUtils.smoothstep;
const noise=(x,z)=>.5+.5*Math.sin(x*.115+z*.039)*Math.cos(z*.13-x*.072);
const bank=(x,center,width)=>Math.exp(-Math.pow((x-center)/width,2));

// Backdrop only: the walking surface, gate route, and farm editor never use this height.
export function farmHorizonHeight(x,z){
 const n=borders.north-z,e=x-borders.east,s=z-borders.south,w=borders.west-x;
 const distance=Math.max(n,e,s,w);
 if(distance<=2.2)return -.25;
 const mask=smooth(distance,2.2,10.2),ridge=noise(x,z);
 const north=n>0?bank(n,17,12)*(2.5+5.1*bank(x,-19,17)+4.6*bank(x,24,14)):0;
 const east=e>0?bank(e,18,15)*(2.4+3.7*bank(z,-29,14)+3.9*bank(z,15,18)):0;
 const south=s>0?bank(s,14,13)*(2.25+3.1*bank(x,-12,21)):0;
 const west=w>0?bank(w,22,15)*(3.2+3.8*bank(z,2,14)):0;
 const pass=1-.88*bank(z,-15,3.6)*(e>0?1-smooth(e,8,17):0);
 return -.25+mask*(.52+ridge*1.05+Math.max(north,east,south,west)*pass);
}

export function makeFarmHorizon(){
 const root=new T.Group();root.name='farm-horizon-relief';
 const geo=new T.PlaneGeometry(116,117,112,114);geo.rotateX(-Math.PI/2);geo.translate(1,0,0);
 const pos=geo.attributes.position,colors=[],c=new T.Color();
 const near=new T.Color('#738c4c'),mid=new T.Color('#90a86d'),far=new T.Color('#8ba69a'),cut=new T.Color('#5f865f');
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=farmHorizonHeight(x,z),d=Math.max(x-26,-22-x,z-26,-26-z);
  pos.setY(i,h);
  c.copy(near).lerp(mid,noise(x,z)*.72).lerp(far,smooth(d,9,33)*.88);
  const ravine=.15*smooth(.5+.5*Math.sin(z*.39+x*.54),.56,1)*smooth(h,.5,3.3);
  c.lerp(cut,ravine);colors.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();geo.computeBoundingSphere();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,color:'#ffffff'});
 const slope=new T.Mesh(geo,material);slope.receiveShadow=true;root.add(slope);
 const seasonal=['#ffffff','#f9f6db','#d7c6a3','#e7eff2'];
 return {root,setSeason(i){material.color.set(seasonal[i]||seasonal[0]);}};
}
