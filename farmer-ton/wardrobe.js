import * as T from '../three.module.js';
import {REST} from './weights.js?v=3';
import {tailoredWardrobe} from './tailored-pattern.js?v=3';
import {nativeSleeveCage} from './native-sleeve.js?v=1';
import {braidGroom} from './braided-groom.js?v=4-motion';
import {nativeHeadSeams} from './native-head-seams.js?v=1';
const headSeams=Uint8Array.from(atob(nativeHeadSeams),x=>x.charCodeAt(0));
import {DEFAULT_PROFILE,farmerAvatarModel} from '../profile-rules.js?v=0.59.0';

// Character-sized coordinates, measured in the approved FBX bind pose. The
// fitted fabric uses its existing articulated skeleton rather than parenting
// clothing to a static prop or swelling the visible body to fake a new shape.
const hairStyles=['short','bob','ponytail'];
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp, sm=T.MathUtils.smoothstep;
const palette={skin:'#ecc5a8',paper:'#e9d9b4',leather:'#84593d',straw:'#b79b57',stitch:'#ead6a4',hardware:'#a38a58'};
const sphere=new T.SphereGeometry(1,16,12);
function cloth(color,name='fabric',roughness=.86){
 const m=new T.MeshStandardMaterial({color,roughness,metalness:0});m.name=name;
 m.customProgramCacheKey=()=> 'fox-stitched-wardrobe-v1';
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBindCloth;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBindCloth=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBindCloth;').replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=vBindCloth;float weave=sin(395.0*p.y+15.0*p.z)*sin(420.0*p.x+165.0*p.z);
   float fold=sin(44.0*p.y+16.0*p.x+12.0*p.z)*sin(30.0*p.z-22.0*p.x);
   diffuseColor.rgb*=1.0+.026*weave+.11*fold+.047*sin(23.0*p.z-8.0*p.y);
  `);
 };return m;
}
function add(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=false;parent.add(m);return m;
}
function orb(parent,m,x,y,z,sx,sy,sz){
 const o=add(parent,sphere,m,x,y,z);o.scale.set(sx,sy,sz);return o;
}
function curve(parent,m,pts,r=.006,segments=15){
 return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),segments,r,5),m);
}
function surface(rings,segments=36,fold=0){
 const p=[],uv=[],indices=[];
 for(let j=0;j<rings.length;j++){
  const [y,rx,rz,cz=0]=rings[j];
  for(let i=0;i<=segments;i++){
   const f=i/segments,t=f*Math.PI*2, ripple=1+fold*Math.sin(10*t)*Math.pow(1-j/(rings.length-1),1.27);
   p.push(Math.sin(t)*rx*ripple,y+fold*.13*Math.cos(t*10)*(1-j/(rings.length-1)),cz+Math.cos(t)*rz*ripple);uv.push(f,j/(rings.length-1));
   if(i&&j){const a=j*(segments+1)+i,b=a-1,c=a-(segments+1),d=b-(segments+1);indices.push(d,c,a,d,a,b)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function headArt(anchor){
 const hair=cloth('#5b392b','cabelo esculpido',.68),hairShade=cloth('#4b2d23','mechas inferiores',.74),hairLight=cloth('#795241','mechas iluminadas',.68);
 const fabrics={straw:cloth(palette.straw,'palha trançada'),rim:cloth('#d0b573','borda de palha'),ribbon:cloth('#ad786f','fita têxtil'),wool:cloth('#778b75','lã canelada'),seam:cloth('#8da489','linha da touca'),tie:cloth('#cb8c76','laço de tecido')};
 const light=new T.Color(),dark=new T.Color();
 function haircut(style){
  const g=new T.Group();g.name='cabelo-fox-'+style;anchor.add(g);
  const fringe=new T.Group();fringe.position.set(0,1.695,.245);g.add(fringe);g.userData.fringe=fringe;
  const onFringe=tuft=>{tuft.userData.underHat=true;tuft.position.sub(fringe.position);fringe.add(tuft);return tuft;};
  // A fitted scalp with a high hairline across the eyes and lower hair at the
  // side/back; bundles then form different silhouettes, not scaled clones.
  const n=48,top=1.825,p=[],i=[];
  for(let j=0;j<=13;j++)for(let k=0;k<=n;k++){
   const t=k/n*2*Math.PI,a=j/13,front=sm(Math.cos(t),.17,.92),back=1-sm(Math.cos(t),-.76,-.04);
   const y0=1.302+front*.23-back*(style==='bob'?.066:style==='long'?.115:.01);
   const y=mix(y0,top,Math.cos(a*Math.PI/2)),r=Math.sin(a*Math.PI/2)*(.96+.035*Math.sin(t*13+3*a)),z=.066+Math.cos(t)*(.302+.019*front)*r;
   p.push(Math.sin(t)*.291*r,y,z);
   if(j&&k){const b=j*(n+1)+k;i.push(b-n-2,b,b-n-1,b-n-2,b-1,b);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(i);geo.computeVertexNormals();const scalp=add(g,geo,hair);scalp.userData.underHat=true;
  const locks=(count,y0,y1,width,drop)=>{
   for(let k=0;k<count;k++){
    const t=k/(count-1)*2-1,x=width*t,endY=mix(y0,y1,Math.abs(t));
    const path=new T.CatmullRomCurve3([
     new T.Vector3(x*.69-.06,1.731-.045*t*t,.226),
     new T.Vector3(x*.92-.026,1.661-.029*t*t,.319),
     new T.Vector3(x+.014,endY+.035,.360-.053*t*t),
     new T.Vector3(x+.035,endY-.042-drop*.14,.366-.079*t*t)
    ]);
    const geo=new T.TubeGeometry(path,11,.040,8,false),attr=geo.attributes.position,q=new T.Vector3();
    for(let j=0;j<=11;j++){
     const u=j/11,c=path.getPointAt(u),fat=mix(.87,1.22,Math.sin(Math.PI*u))*(1-sm(u,.63,1)*.90);
     for(let v=0;v<=8;v++){const i=j*9+v;q.fromBufferAttribute(attr,i).sub(c);attr.setXYZ(i,c.x+q.x*fat,c.y+q.y*fat,c.z+q.z*fat*.74);}
    }
    geo.computeVertexNormals();onFringe(add(g,geo,k%5===1?hairLight:hair));
   }
  };
  if(style==='short'){
   locks(6,1.576,1.526,.232,.030);
   for(let k=0;k<4;k++){const tuft=orb(g,k%2?hair:hairLight,-.14+k*.075,1.743,.226,.079,.094,.108);tuft.rotation.z=-.53;onFringe(tuft);}
  }else if(style==='bob'){
   locks(7,1.577,1.51,.239,.046);
   for(const s of [-1,1])for(let k=0;k<4;k++){
    const o=orb(g,k%2?hairShade:hair,s*(.243+.015*(k%2)),1.344-.035*k,.091-.079*k,.079,.170+.017*k,.090);o.rotation.z=s*.16;o.rotation.x=.10*k;
   }
  }else{
   locks(6,1.589,1.533,.236,.036);
   orb(g,hairShade,0,1.374,-.250,.224,.195,.088);
   orb(g,fabrics.tie,.008,1.409,-.315,.073,.038,.063);
   const pony=new T.Group();pony.position.set(.012,1.402,-.300);g.add(pony);g.userData.pony=pony;
   const tail=orb(pony,hair,.033,-.179,-.003,.087,.199,.075);tail.rotation.z=.26;
   const sheen=orb(pony,hairLight,.040,-.182,-.056,.032,.144,.019);sheen.rotation.z=.24;
  }
  return g;
 }
 const styles=Object.fromEntries(['short','bob','ponytail'].map(s=>[s,haircut(s)]));styles.braids=braidGroom(anchor);
 const straw=new T.Group();straw.name='chapeu-de-palha-trancado';anchor.add(straw);
 add(straw,surface([[1.502,.396,.382,.054],[1.514,.410,.390,.054],[1.535,.401,.369,.054],[1.561,.333,.327,.054],[1.578,.270,.267,.049]],58,.026),fabrics.rim);
 add(straw,surface([[1.554,.280,.270,.052],[1.588,.280,.271,.052],[1.651,.266,.258,.057],[1.760,.231,.221,.060],[1.813,.153,.152,.069],[1.821,.001,.001,.071]],52,.019),fabrics.straw);
 add(straw,surface([[1.571,.282,.272,.052],[1.604,.279,.270,.054],[1.619,.274,.266,.055]],48),fabrics.ribbon);
 orb(straw,fabrics.ribbon,.254,1.600,.194,.068,.026,.018).rotation.z=-.48;
 const beanie=new T.Group();beanie.name='touca-canelada-com-pompom';anchor.add(beanie);
 add(beanie,surface([[1.458,.288,.278,.044],[1.491,.296,.285,.054],[1.541,.294,.286,.061],[1.614,.280,.275,.066],[1.701,.243,.246,.074],[1.789,.183,.184,.086],[1.849,.095,.101,.078],[1.868,.001,.001,.070]],64,.025),fabrics.wool);
 add(beanie,surface([[1.453,.286,.279,.050],[1.469,.299,.288,.053],[1.525,.300,.290,.055],[1.540,.290,.283,.061]],64,.03),fabrics.seam);
 for(let i=0;i<20;i++){const a=i*Math.PI/10;curve(beanie,fabrics.wool,[[Math.sin(a)*.294,1.467,.052+Math.cos(a)*.287],[Math.sin(a+.02)*.301,1.49,.054+Math.cos(a+.02)*.289],[Math.sin(a+.04)*.300,1.519,.059+Math.cos(a+.04)*.292]],.0047,5);}
 orb(beanie,fabrics.seam,0,1.873,.082,.058,.052,.057);
 const cap=new T.Group();cap.name='bone-verde-moldado';anchor.add(cap);
 add(cap,surface([[1.478,.288,.276,.053],[1.528,.297,.290,.058],[1.580,.294,.287,.059],[1.680,.260,.259,.061],[1.758,.192,.188,.068],[1.827,.001,.001,.075]],52,.008),fabrics.wool);
 const brim=orb(cap,cloth('#90885b','aba do boné'),0,1.495,-.233,.237,.019,.164);brim.rotation.x=-.126;
 orb(cap,fabrics.seam,0,1.828,.075,.024,.017,.023);
 const barrette=new T.Group();barrette.name='acessorio-fivela-de-cabelo';anchor.add(barrette);
 const clip=orb(barrette,fabrics.tie,.228,1.513,.281,.062,.018,.011);clip.rotation.z=.53;
 orb(barrette,fabrics.ribbon,.228,1.514,.294,.011,.008,.005);
 return {styles,straw,beanie,cap,barrette,setColor(color){
  hair.color.set(color);dark.copy(hair.color).multiplyScalar(.72);light.copy(hair.color).lerp(new T.Color('#c5a689'),.2);
  hairShade.color.copy(dark);hairLight.color.copy(light);styles.braids.userData.setBraidsColor(color);
 }};
}

function tintedBase(original){
 const material=original.clone(),colors={vFoxHair:{value:new T.Color(DEFAULT_PROFILE.hairColor)},vFoxTop:{value:new T.Color(DEFAULT_PROFILE.shirtColor)},vFoxClothes:{value:new T.Color(DEFAULT_PROFILE.clothesColor)},foxWardrobeModes:{value:new T.Vector4()},foxNativeHairMotion:{value:new T.Vector3()},foxHideTrousers:{value:0},foxWinter:{value:0}};
 material.customProgramCacheKey=()=>original.customProgramCacheKey()+'-wardrobe-tint-r2-native-groom';
 material.onBeforeCompile=(shader,renderer)=>{
  original.onBeforeCompile.call(original,shader,renderer);Object.assign(shader.uniforms,colors);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFoxBind;varying float vFoxCapMask;varying vec2 vArmCloth;attribute vec3 foxNativeBind;attribute float foxOldCap;attribute vec2 foxNativeSleeve;attribute float foxNativeFlex;uniform vec3 foxNativeHairMotion;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFoxBind=foxNativeBind;vFoxCapMask=foxOldCap;vArmCloth=foxNativeSleeve;transformed+=foxNativeFlex*foxNativeHairMotion;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vFoxBind;varying float vFoxCapMask;varying vec2 vArmCloth;
 uniform vec3 vFoxHair,vFoxTop,vFoxClothes;uniform vec4 foxWardrobeModes;uniform float foxHideTrousers,foxWinter;
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 foxPaint=diffuseColor.rgb;vec3 pFox=vFoxBind;
  float foxLight=dot(foxPaint,vec3(.2126,.7152,.0722));
 float foxHair=(1.0-smoothstep(.036,.145,foxLight))*smoothstep(1.145,1.30,pFox.y)*(1.0-smoothstep(.225,.30,pFox.z));
 float foxPants=(1.0-smoothstep(.70,.84,pFox.y))*smoothstep(.125,.21,pFox.y)*(1.0-smoothstep(.25,.39,abs(pFox.x)))*smoothstep(-.16,-.03,pFox.z);
 float foxShirt=smoothstep(.59,.72,pFox.y)*(1.0-smoothstep(1.02,1.13,pFox.y))*smoothstep(.39,.65,foxLight);
 float foxBib=smoothstep(.54,.62,pFox.y)*(1.0-smoothstep(.93,1.04,pFox.y))*smoothstep(.14,.25,pFox.z)*(1.0-smoothstep(.20,.29,abs(pFox.x)))*(1.0-smoothstep(.18,.31,foxLight));
 float foxCap=foxWardrobeModes.w*smoothstep(.07,.72,vFoxCapMask);
 diffuseColor.rgb=mix(foxPaint,vFoxHair*(.44+1.65*foxLight),max(foxHair*foxWardrobeModes.x,foxCap));
 diffuseColor.rgb=mix(diffuseColor.rgb,vFoxTop*(.48+.65*foxLight),foxShirt*foxWardrobeModes.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vFoxClothes*(.58+1.4*foxLight),max(foxPants,foxBib)*foxWardrobeModes.z);
 float sleeve=smoothstep(.055,.68,vArmCloth.x)*foxWinter;
 float yarn=sin(pFox.y*420.0+14.0*pFox.z)*sin(pFox.x*365.0+pFox.z*290.0);
 float yarnEdge=1.0-smoothstep(.004,.018,max(fwidth(pFox.x),fwidth(pFox.y)));
 float clothForm=.565+.28*foxLight+.034*yarn*yarnEdge+.037*sin(28.0*pFox.y-13.0*pFox.z);
 float cuff=foxWinter*smoothstep(.13,.63,vArmCloth.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vFoxClothes*clothForm,sleeve);
 diffuseColor.rgb=mix(diffuseColor.rgb,vFoxClothes*(.665+.37*foxLight),cuff);
 // The dress has fitted stockings underneath the skirt. Preserve even the
 // occluded lower legs, so no open gap can appear during boots/hem flex.
 float foxStocking=foxHideTrousers*smoothstep(.153,.227,pFox.y)*(1.0-smoothstep(.523,.573,pFox.y))*(1.0-smoothstep(.293,.312,abs(pFox.x)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.169,.131)*(.87+.75*foxLight),foxStocking);
 `);
 };
 return {material,colors};
}
/** All wardrobe variants keep the approved base weights and pose setup. */
export function installTonWardrobe(group,mesh,headBone){
 const source=mesh.geometry,original=source.attributes.position;
 const sleeveCage=nativeSleeveCage(source),nativeHeadMask=original.count*2===headSeams.length?headSeams:null;
 const geometry=source.clone(),mask=Float32Array.from({length:original.count},(_,i)=>(nativeHeadMask?.[2*i]||0)/255);
 // Only the lower hair UV islands may flex. Anchor the scalp seam and exclude
 // all cap vertices so the brim, skin, eyes, and outfit stay rigid here.
 const nativeFlex=Uint8Array.from({length:original.count},(_,i)=>{
  const y=original.getY(i),edgeHair=(nativeHeadMask?.[2*i+1]||0)/255;
  return Math.round(255*sm(edgeHair,.27,.90)*(1-sm(mask[i],.03,.14))
   *sm(y,1.16,1.22)*(1-sm(y,1.37,1.43)));
 });
 geometry.setAttribute('foxNativeFlex',new T.BufferAttribute(nativeFlex,1,true));
 geometry.setAttribute('foxNativeBind',original);geometry.setAttribute('foxNativeSleeve',sleeveCage.attribute);geometry.setAttribute('foxOldCap',new T.Float32BufferAttribute(mask,1));mesh.geometry=geometry;
 const p=geometry.attributes.position,{material,colors}=tintedBase(mesh.material);mesh.material=material;
 const fit=tailoredWardrobe(group,mesh),headAnchor=new T.Group();headAnchor.name='fox-vestuario-cabeca';headAnchor.position.set(-REST.head[0],-REST.head[1],-REST.head[2]);headBone.add(headAnchor);
 const h=headArt(headAnchor);let signature='',bakedFringe=false;
 const headParts=[...Object.values(h.styles),h.straw,h.beanie,h.cap];const headDefaults=new Map(headParts.map(o=>[o,o.visible]));
 mesh.userData.nativeHairMotion=colors.foxNativeHairMotion.value;
 function dress(profile={},femaleSculpt=false){
  const female=profile.sex==='female',hat=profile.hat||'cap',outfit=profile.outfit||'overalls',style=profile.hairstyle||'default',accessory=profile.avatarAccessory||'none',hairColor=profile.hairColor||DEFAULT_PROFILE.hairColor,shirtColor=profile.shirtColor||DEFAULT_PROFILE.shirtColor,clothesColor=profile.clothesColor||DEFAULT_PROFILE.clothesColor;
  const paletteFlags=[Boolean(profile.hairColorCustom),Boolean(profile.shirtColorCustom),Boolean(profile.clothesColorCustom)];
  const next=[farmerAvatarModel(profile),femaleSculpt,hat,outfit,style,accessory,hairColor,shirtColor,clothesColor,...paletteFlags].join('/');
  if(next===signature)return;signature=next;
  const authoredHead=!female&&style==='default'&&hat==='cap', remodel=!female&&!authoredHead, sewn=['workshirt','winter','dress'].includes(outfit);
  bakedFringe=authoredHead;
  if(!bakedFringe)colors.foxNativeHairMotion.value.set(0,0,0);
  for(let i=0;i<original.count;i++){
   let x=original.getX(i),y=original.getY(i),z=original.getZ(i);
   if(remodel){
    const cap=mask[i], oldHair=(nativeHeadMask?.[2*i+1]||0)/255;
    x*=1-cap*.30-oldHair*.065; y=mix(y,1.429+(y-1.429)*.61,cap);
    z=mix(z,.069+(z-.069)*.53,cap);
    z=mix(z,.063+(z-.063)*.73,oldHair*.89);
   }
   if(outfit==='dress'){
    const taper=sm(y,.151,.244)*(1-sm(y,.452,.562))*(1-sm(Math.abs(x),.275,.310))*.43;
    x=mix(x,Math.sign(x)*.151,taper);z=mix(z,.081,taper);
   }
   if(sewn){
    // Give the layered cloth depth: bring the integrated seams, bib and
    // shirt sleeves just inside the replacement fabric. No change to boots,
    // fingers, backpack or face; the original rig keeps the same positions.
    const body=sm(y,.43,.64)*(1-sm(y,.985,1.077))*(1-sm(Math.abs(x),.254,.332))*(1-sm(sleeveCage.attribute.getX(i),.16,.56));
    x*=1-.085*body;z-=sm(z,.12,.185)*body*.059;
    if(outfit==='winter'){
     x+=sleeveCage.offset[3*i];y+=sleeveCage.offset[3*i+1];z+=sleeveCage.offset[3*i+2];
    }
   }
   p.setXYZ(i,x,y,z);
  }
  p.needsUpdate=true;
  if(remodel||sewn)geometry.computeVertexNormals();else {geometry.attributes.normal.array.set(source.attributes.normal.array);geometry.attributes.normal.needsUpdate=true;}
  mesh.userData.activeWardrobe={female,hat,outfit,style,accessory};
  fit.shirt.visible=outfit==='workshirt';fit.winter.visible=outfit==='winter';fit.dress.visible=outfit==='dress';
  fit.fabrics.shirt.color.set(shirtColor);fit.fabrics.shell.color.set(clothesColor);fit.fabrics.skirt.color.set(clothesColor);
  fit.accessories.forEach(o=>{o.visible=o.name==='acessorio-'+accessory;});
  const picked=style==='default'?(female?'braids':'short'):style;
  for(const [id,o] of Object.entries(h.styles)){
   o.visible=!femaleSculpt&&!authoredHead&&id===picked;
   for(const part of o.children)if(part.userData.underHat)part.visible=hat==='none';
   if(o.userData.fringe)o.userData.fringe.visible=hat==='none';
  }
  h.straw.visible=hat==='straw';h.beanie.visible=hat==='beanie';h.cap.visible=hat==='cap'&&!authoredHead;
  h.barrette.visible=accessory==='barrette'&&(hat==='none'||female);
  for(const o of headParts)headDefaults.set(o,o.visible);
  h.setColor(hairColor);
  colors.vFoxHair.value.set(hairColor);colors.vFoxTop.value.set(outfit==='winter'?clothesColor:shirtColor);colors.vFoxClothes.value.set(clothesColor);
  colors.foxHideTrousers.value=outfit==='dress'?1:0;colors.foxWinter.value=outfit==='winter'?1:0;
 colors.foxWardrobeModes.value.set(paletteFlags[0]||hairColor!==DEFAULT_PROFILE.hairColor?1:0,paletteFlags[1]||outfit==='winter'||shirtColor!==DEFAULT_PROFILE.shirtColor?1:0,paletteFlags[2]||clothesColor!==DEFAULT_PROFILE.clothesColor?1:0,remodel?1:0);
 }
 dress.setConceptReplacement=({head,matchingHat,headCap,fullModel=false})=>{
  for(const o of fit.accessories)o.visible=!fullModel&&o.name==='acessorio-'+mesh.userData.activeWardrobe?.accessory;
  for(const [o,visible] of headDefaults){
   const hatPart=o===h.straw||o===h.beanie||o===h.cap;
   o.visible=visible&&(!head||hatPart)&&(!(matchingHat||headCap)||!hatPart);
  }
 };
 dress.pose=(pose)=>{
  if(h.styles.braids.visible)h.styles.braids.userData.poseBraids(pose);
  const secondary=pose.secondary;
  if(!secondary)return;
  if(bakedFringe){const a=secondary.fringe;colors.foxNativeHairMotion.value.set(.19*a.z,.16*a.x,.22*a.x);}
  for(const key of hairStyles){
   const style=h.styles[key];
   if(!style.visible)continue;
   const fringe=style.userData.fringe,pony=style.userData.pony;
   if(fringe?.visible){const a=secondary.fringe;fringe.rotation.set(a.x,a.y,a.z);}
   if(pony){const a=secondary.pony;pony.rotation.set(a.x,a.y,a.z);}
  }
 };
 return dress;

}
