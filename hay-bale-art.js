import * as T from './three.module.js';
const rnd=(n,k)=>{const s=Math.sin(n*92.41+k*19.18)*48113.446;return s-Math.floor(s);};
const radius=(r,p)=>{const c=Math.cos(p),s=Math.sin(p);return [r[0]*Math.sign(c)*Math.abs(c)**.58,r[1]*Math.sign(s)*Math.abs(s)**.77];};
let makeGeometry;
const hayMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
const cordMat=new T.MeshStandardMaterial({color:'#ab7945',roughness:.96});
const strawMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
function createGeometry(){
 const v=[],c=[],f=[],color=new T.Color();
 const pal=['#c3a366','#e5bf76','#ae8c54','#d5b36c','#d0aa61','#e0c489'];
 const m=28,steps=12;
 for(let j=0;j<=steps;j++)for(let i=0;i<m;i++){
  const a=i*Math.PI*2/m,xx=j/steps*2-1,k=Math.min(1,(1-Math.abs(xx))/.21);
  const shell=.69+.31*Math.sin(k*Math.PI/2);
  const [z,y]=radius([.306*shell,.232*shell],a);
  const rough=(rnd(i,j)-.5)*.023;
  v.push(xx*.506,.245+y+rough,z+rough);
  color.set(pal[Math.floor(rnd(i,j+1)*pal.length)]).multiplyScalar(.95+Math.sin(j*2.4+i*.3)*.048);c.push(color.r,color.g,color.b);
  if(j){const b=j*m+i,other=j*m+(i+1)%m;f.push(b-m,b,other, b-m,other,other-m);}
 }
 for(const end of [0,steps]){const cen=v.length/3,sign=end?1:-1;v.push(sign*.519,.245,0);color.set('#bd9c5c');c.push(color.r,color.g,color.b);
  for(let i=0;i<m;i++){const a=end*m+i,b=end*m+(i+1)%m;f.push(cen,end?b:a,end?a:b);}
 }
 const geometry=(positions,cols,indices)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(indices);g.computeVertexNormals();return g;
 };
 const scrap=[],scrapColor=[],scrapIndices=[];
 for(let i=0;i<224;i++){
  const a=rnd(i,1)*Math.PI*2,x=(rnd(i,2)-.5)*.96,shell=.70+.30*Math.sin(Math.min(1,(1-Math.abs(x)/.506)/.21)*Math.PI/2);
  const [z,y]=radius([.318*shell,.245*shell],a);
  const len=.04+rnd(i,4)*.122,w=.006+rnd(i,5)*.006,b=scrap.length/3;
  const drift=(rnd(i,8)-.5)*.04;
  scrap.push(x-len*.5,.244+y-w*Math.cos(a),z+w*Math.sin(a),x+len*.12,.244+y+w*Math.cos(a),z-w*Math.sin(a),x+len*.65,.245+y+drift,z+drift*.42);
  color.set(pal[i%pal.length]);for(let j=0;j<3;j++)scrapColor.push(color.r,color.g,color.b);
  scrapIndices.push(b,b+1,b+2);
 }
 const cords=[-.24,.24].map(x=>{
  const path=new T.CatmullRomCurve3(Array.from({length:28},(_,i)=>{const a=i*Math.PI*2/28;const [z,y]=radius([.322,.250],a);return new T.Vector3(x,.248+y,z);}),true);
  return new T.TubeGeometry(path,34,.012,5,true);
 });
 return [geometry(v,c,f),geometry(scrap,scrapColor,scrapIndices),...cords];
}
export function boundHay(){
 const group=new T.Group();group.name='Fardo de palha amarrado';
 makeGeometry??=createGeometry();
 for(const [i,geometry] of makeGeometry.entries()){
  const mesh=new T.Mesh(geometry,i>1?cordMat:i===1?strawMat:hayMat);
  mesh.castShadow=i===0;mesh.receiveShadow=true;group.add(mesh);
 }
 group.rotation.y=.117;return group;
}
