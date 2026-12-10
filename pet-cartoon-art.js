import * as T from './three.module.js';
import {carameloStudioMaterial} from './caramelo-studio.js?v=0.58.7r6';
import {petShellGeometry} from './pet-shell-geometry.js?v=0.58.7r2';
const decoded=new Map();
const smooth=(a,b,t)=>{let n=Math.min(1,Math.max(0,(t-a)/(b-a)));return n*n*(3-2*n)};
const pi=Math.PI;
function geometry(id){
 if(!decoded.has(id)){
  const bytes=Uint8Array.from(atob(petShellGeometry[id]),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);
  const count=v.getUint16(0,true),tri=v.getUint16(2,true),positions=new Float32Array(count*3),colors=new Float32Array(count*3),index=new Uint16Array(tri*3);
  let o=4;for(let i=0;i<count;i++,o+=9){for(let k=0;k<3;k++){positions[i*3+k]=v.getInt16(o+k*2,true)/16384;colors[i*3+k]=(v.getUint8(o+6+k)/255)**2}}
  for(let i=0;i<index.length;i++)index[i]=v.getUint16(o+i*2,true);
  decoded.set(id,{positions,colors,index});
 }
 const {positions,colors,index}=decoded.get(id),g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(positions.slice(),3));
 g.setAttribute('color',new T.BufferAttribute(colors.slice(),3));g.setIndex(new T.BufferAttribute(index.slice(),1));g.computeVertexNormals();return g;
}
function material(blink,dog=false){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0});
 m.customProgramCacheKey=()=> dog?'harvestao-caramelo-ref-v3':'harvestao-pet-closed-shell-v2';
 m.onBeforeCompile=s=>{
  s.uniforms.petLids=blink;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 petEyes; varying vec2 vPetEyes;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPetEyes=petEyes;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float petLids; varying vec2 vPetEyes;')
   .replace('#include <color_fragment>',`#include <color_fragment>
   float petLid=(1.0-petLids)*vPetEyes.x;
   float petLine=1.0-smoothstep(0.14,0.37,abs(vPetEyes.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.56,0.31,0.14),vec3(0.08,0.04,0.025),petLine),petLid);
   `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 petView=isOrthographic?vec3(0.0,0.0,1.0):normalize(vViewPosition);
   float ink=(1.0-smoothstep(0.10,0.30,abs(dot(normal,petView))))*${dog?'0.42':'0.96'};
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.050,0.023,0.014),diffuseColor.rgb,0.13),ink);
   `);
 };
 return m;
}
function makePet(id){
 const dog=id==='dog',pig=id==='pig',four=dog||pig;
 const root=new T.Group();root.name=dog?'companion-caramelo':'pet-'+id;root.userData.seasonalExclude=true;
 const bones=[];
 function bone(name,x=0,y=0,z=0,parent=root){const b=new T.Bone();b.name=id+'-'+name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b}
 const body=bone('body'),head=bone('head',0,dog?.59:pig?.47:.51,dog?.41:pig?.37:.255);
 const eyes=new T.Object3D();eyes.name=id+'-eyes';head.add(eyes);
 const tail=bone('tail',0,dog?.43:pig?.45:.39,dog?-.37:pig?-.49:-.21);
 const legs=[],ears=[];
 for(const side of [-1,1])for(const z of dog?[.249,-.336]:four?[.211,-.291]:[.03]){
 const part=bone('leg',side*(dog?.208:pig?.229:.105),dog?.274:four?.244:.165,z);
 part.userData.restY=part.position.y;part.userData.legIndex=legs.length;legs.push(part);
}
 if(dog)for(const side of [-1,1])ears.push(bone('ear',side*.239,.21,-.085,head));
 const g=geometry(id),p=g.attributes.position,colors=g.attributes.color,baseColors=colors.array.slice();
 const inds=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4),eyeData=new Float32Array(p.count*2),fur=new Uint8Array(p.count);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);
  const h=smooth(four?.13:.12,four?.44:.33,z)*smooth(four?.31:.33,four?.57:.59,y);
  const wag=1-smooth(dog?-.52:pig?-.62:-.52,dog?-.36:pig?-.49:-.21,z);
  const foot=dog?(1-smooth(.145,.365,y))*smooth(.061,.141,ax)*(1-smooth(.32,.45,z)):(1-smooth(four?.11:.079,four?.345:.218,y))*(four?smooth(.075,.18,ax):1);
  let ear=dog?smooth(.216,.341,ax)*smooth(.50,.62,y)*smooth(.13,.24,z)*(1-smooth(.435,.57,z))*.93:0;
  const leg=x<0?(four?(z>-.03?0:1):0):(four?(z>-.03?2:3):1);
  const ranked=[[0,Math.max(.025,(1-h)*(1-wag)*(1-foot))],[1,h*(1-ear)*(1-foot)],[2,wag*(1-foot)],[3+leg,foot],[7+(x>0?1:0),ear]].filter((a)=>a[1]>.0001).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=ranked.reduce((t,k)=>t+k[1],0);ranked.forEach(([index,w],j)=>{inds[i*4+j]=index;weights[i*4+j]=w/sum});
  if(dog){
   const ex=(ax-.144)/.045,ey=(y-.863)/.061;
   eyeData[i*2]=(1-smooth(.75,1.18,Math.hypot(ex,ey)))*smooth(.440,.535,z);
   eyeData[i*2+1]=(y-.863)/.061;
   const r=baseColors[i*3],gr=baseColors[i*3+1],b=baseColors[i*3+2],redCloth=y>.31&&y<.55&&z>.10&&r>gr*1.66&&gr<b*2.2;
   if(r>.14&&gr>.085&&r>gr*1.06&&gr>b*1.19&&!redCloth)fur[i]=1;
  }
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(inds,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));g.setAttribute('petEyes',new T.Float32BufferAttribute(eyeData,2));
 const blink={value:1},mode={value:0},m=material(blink,dog),studio=dog?carameloStudioMaterial(m,blink,mode):null,mesh=new T.SkinnedMesh(g,m);mesh.name=id+'-sculpture';mesh.castShadow=true;mesh.receiveShadow=true;
 // The scene puts pets on different parents and in rotated plots; a conservative local
 // sphere covers all animation poses without scanning deformed vertices every frame.
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.435,0),1.15);
 root.add(mesh);root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
 mesh.onBeforeRender=()=>{blink.value=eyes.scale.y;studio?.onRender()};
 let shadowMaterial;if(dog){shadowMaterial=new T.MeshBasicMaterial({color:'#4a3e2c',transparent:true,opacity:.15,depthWrite:false});const shadow=new T.Mesh(new T.CircleGeometry(.47,24),shadowMaterial);shadow.rotation.x=-pi/2;shadow.scale.set(.74,1.36,1);shadow.position.y=.018;root.add(shadow)}
 function setCoat(coat){
  if(!dog)return;studio?.setCoat(coat);
  const tone=new T.Color(),coatColor={brown:'#76513a',black:'#343833',blackWhite:'#343833',whiteBlack:'#e8e3cf'}[coat];
  colors.array.set(baseColors);
  if(coatColor)for(let i=0;i<colors.count;i++){
   if(!fur[i])continue;
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);let pick=coatColor;
   if(coat==='blackWhite'&&((z>.18&&y<.51&&ax<.16)||y<.129))pick='#dddcc9';
   if(coat==='whiteBlack'&&((ax>.232&&y>.58&&z>.24)||(x>.065&&z<.04)||(x<-.122&&y>.77)))pick='#41443c';
   const k=i*3,shade=Math.min(1,.57+(baseColors[k]+baseColors[k+1]+baseColors[k+2])*.36);
   tone.set(pick).multiplyScalar(shade);colors.setXYZ(i,tone.r,tone.g,tone.b);
  }
  colors.needsUpdate=true;
 }
 return {root,body,head,eyes,legs,ears,tail,shadowMaterial,mesh,setCoat,disposeArt:()=>{m.dispose();skeleton.dispose()}};
}
export const newCartoonDog=()=>makePet('dog');
export const newCartoonFarmPet=id=>makePet(id);
