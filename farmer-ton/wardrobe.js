import * as T from '../three.module.js';
import {packWeights,rawTonWeights,REST} from './weights.js?v=2';
import {DEFAULT_PROFILE,farmerAvatarModel} from '../profile-rules.js?v=0.59.0';

// Character-sized coordinates, measured in the approved FBX bind pose. The
// fitted fabric uses its existing articulated skeleton rather than parenting
// clothing to a static prop or swelling the visible body to fake a new shape.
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
function fitted(parent,skeleton,bind,source,material,name,policy){
 const p=source.attributes.position,ids=new Uint16Array(p.count*4),values=new Float32Array(p.count*4);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),row=policy?.(x,y,z)??rawTonWeights(x,y,z),packed=packWeights(row);
  ids.set(packed.bones,i*4);values.set(packed.weights,i*4);
 }
 source.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));source.setAttribute('skinWeight',new T.Float32BufferAttribute(values,4));
 const mesh=new T.SkinnedMesh(source,material);mesh.name=name;mesh.castShadow=true;mesh.frustumCulled=false;parent.add(mesh);mesh.bind(skeleton,bind);return mesh;
}
function tailoredWeights(kind,x,y,z){
 const row=rawTonWeights(x,y,z);
 if(kind==='hem'){
  // Base follows the pelvis; each half follows a fraction of its own walking
  // step so the skirt stays over the legs, without splitting the front seam.
  row.fill(0);const stride=(1-sm(y,.24,.70))*.58,right=sm(x,-.19,.19);
  row[0]=1-stride;row[4]=stride*(1-right);row[7]=stride*right;
 }else if(kind==='torso'){
  row.fill(0);row[0]=1;
 }
 return row;
}
function garments(group,mesh){
 const art=new T.Group();art.name='fox-novo-guarda-roupa';group.add(art);
 const bind=mesh.bindMatrix,skeleton=mesh.skeleton;
 const fabrics={shell:cloth('#647b68','sarja escovada'),trim:cloth(palette.paper,'lã de forro',.96),shirt:cloth('#dfc9a5','camisa de linho'),skirt:cloth('#9a738c','vestido tramado'),apron:cloth('#e3c9a2','avental cru'),seam:cloth(palette.stitch,'costura fina'),button:cloth(palette.hardware,'latão envelhecido',.47)};
 const shell=(name,c,m,rings,fold=0,p='torso')=>fitted(c,skeleton,bind,surface(rings,40,fold),m,name,tailoredWeights.bind(null,p));
 const shirt=new T.Group();shirt.name='camisa-camponesa-com-pregas';art.add(shirt);
 const winter=new T.Group();winter.name='casaco-de-inverno-forrado';art.add(winter);
 const dress=new T.Group();dress.name='vestido-de-campo-com-avental';art.add(dress);
 shell('camisa-corpo-e-barra',shirt,fabrics.shirt,[[.591,.262,.234,.025],[.625,.273,.248,.026],[.70,.275,.256,.020],[.77,.264,.252,.007],[.89,.251,.235,.004],[.99,.232,.201,.008],[1.071,.161,.123,.027],[1.095,.102,.105,.033]],.016);
 shell('casaco-quadril-e-capuz',winter,fabrics.shell,[[.475,.281,.237,.042],[.56,.278,.256,.044],[.66,.278,.254,.026],[.78,.278,.266,.006],[.92,.271,.253,.005],[1.015,.226,.222,.005],[1.075,.185,.167,.010],[1.111,.116,.127,.025]],.023);
 shell('vestido-fitted-bodice',dress,fabrics.skirt,[[.61,.248,.224,.022],[.70,.234,.218,.014],[.78,.229,.232,.008],[.87,.244,.233,.008],[.98,.220,.189,.019],[1.068,.153,.125,.027],[1.092,.105,.105,.030]],.018);
 shell('saia-com-gomos',dress,fabrics.skirt,[[.24,.377,.315,.080],[.28,.359,.303,.075],[.39,.327,.280,.064],[.52,.285,.252,.050],[.63,.255,.233,.034],[.69,.238,.221,.025]],.049,'hem');
 shell('barra-bordada',dress,fabrics.trim,[[.244,.392,.328,.080],[.267,.380,.322,.076],[.288,.369,.314,.074]],.048,'hem');
 // An apron is a separate curved panel, not a recoloured region of the base mesh.
 const apronP=[],apronI=[],span=20;
 const apronProfile=[[.306,.363,.304,.074,.55],[.390,.328,.282,.065,.58],[.497,.294,.260,.053,.60],[.598,.267,.244,.041,.58],[.673,.246,.229,.028,.51]];
 for(let j=0;j<apronProfile.length;j++)for(let k=0;k<=span;k++){
  const [y,rx,rz,cz,width]=apronProfile[j],a=(2*k/span-1)*width,wrinkle=1+.023*Math.sin(k*.91+j);
  apronP.push(Math.sin(a)*rx*wrinkle,y+(j===0?.013*Math.cos(a*5):0),cz+Math.cos(a)*(rz+.039)*wrinkle);
  if(j&&k){const b=j*(span+1)+k;apronI.push(b-span-2,b-span-1,b,b-span-2,b,b-1);}
 }
 const apronGeo=new T.BufferGeometry();apronGeo.setAttribute('position',new T.Float32BufferAttribute(apronP,3));apronGeo.setIndex(apronI);apronGeo.computeVertexNormals();
 fabrics.apron.side=T.DoubleSide;
 fitted(dress,skeleton,bind,apronGeo,fabrics.apron,'avental-franzido',tailoredWeights.bind(null,'hem'));
 const sleeves=(outfit,mat,length,r0,r1)=>{
  for(const s of [-1,1]){
   const shoulder=new T.Vector3(s*.240,.944,.041),elbow=new T.Vector3(s*.393,.770,.068),wrist=new T.Vector3(s*.486,.653,.10),end=elbow.clone().lerp(wrist,length);
   const axis=end.clone().sub(shoulder).normalize(),b=new T.Vector3(0,0,1),a=b.clone().cross(axis).normalize();b.copy(axis).cross(a).normalize();
   const geometry=surface([[0,0,0],[.08,r0*.8,r0*.82],[.18,r0,r0],[.46,r0*.93,r0*.90],[.77,r1*1.11,r1*1.08],[.92,r1,r1],[1,r1*.92,r1*.91]],26,.07);
   const pp=geometry.attributes.position;
   for(let i=0;i<pp.count;i++){
    const v=shoulder.clone().lerp(end,pp.getY(i)).addScaledVector(a,pp.getX(i)).addScaledVector(b,pp.getZ(i));
    pp.setXYZ(i,v.x,v.y,v.z);
   }
   geometry.computeVertexNormals();
   fitted(outfit,skeleton,bind,geometry,mat, 'manga-costurada-'+s);
  }
 };
 sleeves(winter,fabrics.shell,.76,.123,.093);sleeves(shirt,fabrics.shirt,.12,.117,.091);sleeves(dress,fabrics.trim,.04,.113,.078);
 const seams=(g,m,z,y0,y1,count)=>{curve(g,fabrics.seam,[[0,y0,z],[.008,(y0+y1)*.5,z+.009],[.006,y1,z-.035]],.0048,18);for(let i=0;i<count;i++){const f=(i+.2)/count;orb(g,m,.019,mix(y0,y1,f),z+.006-.035*f,.013,.013,.007);}};
 seams(shirt,fabrics.button,.273,.650,.994,5);seams(winter,fabrics.button,.281,.549,1.020,6);
 for(const s of [-1,1]){
  // collar, gusset and contrasting stitches give each outfit a different read at play scale.
  curve(shirt,fabrics.seam,[[s*.117,1.075,.141],[s*.09,1.031,.195],[s*.023,1.01,.220]],.012);
  curve(winter,fabrics.trim,[[s*.118,1.101,.138],[s*.168,1.065,.182],[s*.18,.985,.239],[s*.080,.929,.260]],.023,22);
  curve(winter,fabrics.seam,[[s*.156,.699,.239],[s*.191,.738,.234],[s*.225,.752,.218]],.008);
  curve(dress,fabrics.seam,[[s*.124,.667,.255],[s*.181,.681,.199],[s*.239,.687,.017],[s*.144,.690,-.147]],.007);
 }
 orb(winter,fabrics.shell,0,1.016,-.179,.196,.132,.119);
 orb(winter,fabrics.trim,0,1.064,-.171,.142,.093,.081);
 const buckle=orb(dress,fabrics.trim,0,.688,.258,.043,.028,.014);buckle.rotation.z=.14;
 const accessoryRig=new T.Group();accessoryRig.name='fox-acessorios-do-corpo';art.add(accessoryRig);
 const equipment=[
  ['bandana',cloth('#de805d','lenço terracota'),(.0)],
  ['pendant',cloth('#c2a070','medalhão',.47),0],
  ['satchel',cloth('#aa7651','couro de bolsa'),0]
 ].map(([id,material])=>{const g=new T.Group();g.name='acessorio-'+id;accessoryRig.add(g);return[g,material]});
 const [[bandana,band],[pendant,pend],[satchel,bag]]=equipment;
 curve(bandana,band,[[-.127,1.08,.117],[0,1.05,.186],[.127,1.08,.117]],.027);
 orb(bandana,band,.024,1.003,.189,.053,.070,.017).rotation.z=.43;
 curve(pendant,pend,[[-.111,1.076,.155],[0,.967,.256],[.109,1.076,.158]],.008);
 orb(pendant,pend,0,.953,.270,.028,.033,.011);
 curve(satchel,bag,[[-.205,1.072,.124],[-.142,.966,.241],[.087,.819,.256],[.217,.683,.180]],.017,24);
 orb(satchel,bag,.252,.687,.090,.092,.128,.094);
 orb(satchel,fabrics.button,.276,.713,.165,.018,.018,.010);
 return {shirt,winter,dress,accessories:[bandana,pendant,satchel],fabrics};
}

function headArt(anchor){
 const hair=cloth('#5b392b','cabelo esculpido',.68),hairShade=cloth('#4b2d23','mechas inferiores',.74),hairLight=cloth('#795241','mechas iluminadas',.68);
 const fabrics={straw:cloth(palette.straw,'palha trançada'),rim:cloth('#d0b573','borda de palha'),ribbon:cloth('#ad786f','fita têxtil'),wool:cloth('#778b75','lã canelada'),seam:cloth('#8da489','linha da touca'),tie:cloth('#cb8c76','laço de tecido')};
 const light=new T.Color(),dark=new T.Color();
 function haircut(style){
  const g=new T.Group();g.name='cabelo-fox-'+style;anchor.add(g);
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
    geo.computeVertexNormals();const tuft=add(g,geo,k%5===1?hairLight:hair);tuft.userData.underHat=true;
   }
  };
  if(style==='short'){
   locks(6,1.576,1.526,.232,.030);
   for(let k=0;k<4;k++){const tuft=orb(g,k%2?hair:hairLight,-.14+k*.075,1.743,.226,.079,.094,.108);tuft.rotation.z=-.53;tuft.userData.underHat=true;}
  }else if(style==='bob'){
   locks(7,1.577,1.51,.239,.046);
   for(const s of [-1,1])for(let k=0;k<4;k++){
    const o=orb(g,k%2?hairShade:hair,s*(.243+.015*(k%2)),1.344-.035*k,.091-.079*k,.079,.170+.017*k,.090);o.rotation.z=s*.16;o.rotation.x=.10*k;
   }
  }else if(style==='braids'){
   locks(6,1.573,1.510,.238,.036);
   for(const s of [-1,1]){
    const braid=new T.Group();braid.name='trança-'+s;braid.rotation.z=s*.13;braid.position.set(s*.226,1.368,-.015);g.add(braid);
    for(let k=0;k<6;k++)for(let l=0;l<2;l++){
     const o=orb(braid,(k+l)%2?hair:hairShade,(l?1:-1)*(.028-k*.002),-.048*k,Math.sin((k+l)*1.7)*.010,.037-k*.002,.056-k*.003,.044-k*.004);o.rotation.z=(l?1:-1)*.43;
    }
    orb(braid,fabrics.tie,0,-.254,0,.034,.025,.032);orb(braid,hair,0,-.298,0,.032,.055,.029);
   }
  }else{
   locks(6,1.589,1.533,.236,.036);
   orb(g,hairShade,0,1.374,-.250,.224,.195,.088);
   orb(g,fabrics.tie,.008,1.409,-.315,.073,.038,.063);
   const tail=orb(g,hair,.045,1.223,-.303,.087,.199,.075);tail.rotation.z=.26;
   const sheen=orb(g,hairLight,.052,1.220,-.356,.032,.144,.019);sheen.rotation.z=.24;
  }
  return g;
 }
 const styles=Object.fromEntries(['short','bob','braids','ponytail'].map(s=>[s,haircut(s)]));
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
  hairShade.color.copy(dark);hairLight.color.copy(light);
 }};
}

function tintedBase(original){
 const material=original.clone(),colors={vFoxHair:{value:new T.Color(DEFAULT_PROFILE.hairColor)},vFoxTop:{value:new T.Color(DEFAULT_PROFILE.shirtColor)},vFoxClothes:{value:new T.Color(DEFAULT_PROFILE.clothesColor)},foxWardrobeModes:{value:new T.Vector4()},foxHideTrousers:{value:0}};
 material.customProgramCacheKey=()=>original.customProgramCacheKey()+'-wardrobe-tint-r1';
 material.onBeforeCompile=(shader,renderer)=>{
  original.onBeforeCompile.call(original,shader,renderer);Object.assign(shader.uniforms,colors);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFoxBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFoxBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vFoxBind;
 uniform vec3 vFoxHair,vFoxTop,vFoxClothes;uniform vec4 foxWardrobeModes;uniform float foxHideTrousers;
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 foxPaint=diffuseColor.rgb;vec3 pFox=vFoxBind;
 if(foxHideTrousers>0.5 && vFoxBind.y>.205 && vFoxBind.y<.535 && abs(vFoxBind.x)<.29) discard;
 float foxLight=dot(foxPaint,vec3(.2126,.7152,.0722));
 float foxHair=(1.0-smoothstep(.036,.145,foxLight))*smoothstep(1.145,1.30,pFox.y)*(1.0-smoothstep(.225,.30,pFox.z));
 float foxPants=(1.0-smoothstep(.70,.84,pFox.y))*smoothstep(.125,.21,pFox.y)*(1.0-smoothstep(.25,.39,abs(pFox.x)))*smoothstep(-.16,-.03,pFox.z);
 float foxShirt=smoothstep(.59,.72,pFox.y)*(1.0-smoothstep(1.02,1.13,pFox.y))*smoothstep(.39,.65,foxLight);
 float foxBib=smoothstep(.54,.62,pFox.y)*(1.0-smoothstep(.93,1.04,pFox.y))*smoothstep(.14,.25,pFox.z)*(1.0-smoothstep(.20,.29,abs(pFox.x)))*(1.0-smoothstep(.18,.31,foxLight));
 float foxCap=foxWardrobeModes.w*smoothstep(1.447,1.550,pFox.y);
 diffuseColor.rgb=mix(foxPaint,vFoxHair*(.44+1.65*foxLight),max(foxHair*foxWardrobeModes.x,foxCap));
 diffuseColor.rgb=mix(diffuseColor.rgb,vFoxTop*(.48+.65*foxLight),foxShirt*foxWardrobeModes.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vFoxClothes*(.58+1.4*foxLight),max(foxPants,foxBib)*foxWardrobeModes.z);
 `);
 };
 return {material,colors};
}
/** All wardrobe variants keep the approved base weights and pose setup. */
export function installTonWardrobe(group,mesh,headBone){
 const source=mesh.geometry,original=source.attributes.position;
 const geometry=source.clone();mesh.geometry=geometry;
 const p=geometry.attributes.position,{material,colors}=tintedBase(mesh.material);mesh.material=material;
 const fit=garments(group,mesh),headAnchor=new T.Group();headAnchor.name='fox-vestuario-cabeca';headAnchor.position.set(-REST.head[0],-REST.head[1],-REST.head[2]);headBone.add(headAnchor);
 const h=headArt(headAnchor);let signature='';
 return function dress(profile={}){
  const female=profile.sex==='female',hat=profile.hat||'cap',outfit=profile.outfit||'overalls',style=profile.hairstyle||'default',accessory=profile.avatarAccessory||'none',hairColor=profile.hairColor||DEFAULT_PROFILE.hairColor,shirtColor=profile.shirtColor||DEFAULT_PROFILE.shirtColor,clothesColor=profile.clothesColor||DEFAULT_PROFILE.clothesColor;
  const next=[farmerAvatarModel(profile),female,hat,outfit,style,accessory,hairColor,shirtColor,clothesColor].join('/');
  if(next===signature)return;signature=next;
  const authoredHead=!female&&style==='default'&&hat==='cap', remodel=female||!authoredHead, sewn=outfit!=='overalls';
  for(let i=0;i<original.count;i++){
   let x=original.getX(i),y=original.getY(i),z=original.getZ(i);
   if(female){
    const neck=sm(y,.995,1.105)*(1-sm(y,1.18,1.29)),jaw=sm(y,1.093,1.19)*(1-sm(y,1.29,1.44)),waist=sm(y,.54,.69)*(1-sm(y,.78,.99)),face=sm(y,1.18,1.34)*(1-sm(y,1.48,1.58));
    x*=1-waist*.13-neck*.105-jaw*.10+face*.018;z+=face*sm(z,.16,.28)*.008-jaw*sm(z,.16,.30)*.017;
   }
   if(remodel){
    const cap=sm(y,1.43,1.51),brim=(1-sm(z,-.24,-.185))*sm(y,1.29,1.43);
    x*=1-cap*.09;y-=cap*.085+brim*.035;z=mix(z,.059+(z-.059)*.84,cap);z=mix(z,-.176,brim*.95);
   }
   if(sewn){
    // Give the layered cloth depth: bring the integrated seams, bib and
    // shirt sleeves just inside the replacement fabric. No change to boots,
    // fingers, backpack or face; the original rig keeps the same positions.
    const body=sm(y,.43,.64)*(1-sm(y,.985,1.077))*(1-sm(Math.abs(x),.254,.332));
    x*=1-.085*body;z-=sm(z,.12,.185)*body*.059;
    const side=Math.sign(x), shoulder=sm(Math.abs(x),.20,.337)*(1-sm(Math.abs(x),.434,.481))*sm(y,.656,.733)*(1-sm(y,.948,.999));
    const amount=outfit==='winter'?.28:.24, center=mix(.398,.244,sm(y,.76,.94));
    x=mix(x,side*center,shoulder*amount);z=mix(z,.054,shoulder*amount);
   }
   p.setXYZ(i,x,y,z);
  }
  p.needsUpdate=true;
  if(remodel||sewn)geometry.computeVertexNormals();else {geometry.attributes.normal.array.set(source.attributes.normal.array);geometry.attributes.normal.needsUpdate=true;}
  mesh.userData.activeWardrobe={female,hat,outfit,style,accessory};
  fit.shirt.visible=outfit==='workshirt';fit.winter.visible=outfit==='winter';fit.dress.visible=outfit==='dress';
  fit.fabrics.shirt.color.set(shirtColor);fit.fabrics.shell.color.set(clothesColor);fit.fabrics.skirt.color.set(clothesColor);
  fit.accessories.forEach(o=>{o.visible=o.name==='acessorio-'+accessory;});
  const picked=style==='default'?(female?'bob':'short'):style;
  for(const [id,o] of Object.entries(h.styles)){
   o.visible=!authoredHead&&id===picked;
   for(const part of o.children)if(part.userData.underHat)part.visible=hat==='none';
  }
  h.straw.visible=hat==='straw';h.beanie.visible=hat==='beanie';h.cap.visible=hat==='cap'&&!authoredHead;
  h.barrette.visible=accessory==='barrette'&&(hat==='none'||female);
  h.setColor(hairColor);
  colors.vFoxHair.value.set(hairColor);colors.vFoxTop.value.set(outfit==='winter'?clothesColor:shirtColor);colors.vFoxClothes.value.set(clothesColor);
  colors.foxHideTrousers.value=outfit==='dress'?1:0;
 colors.foxWardrobeModes.value.set(hairColor!==DEFAULT_PROFILE.hairColor?1:0,outfit==='winter'||shirtColor!==DEFAULT_PROFILE.shirtColor?1:0,clothesColor!==DEFAULT_PROFILE.clothesColor?1:0,remodel?1:0);
 };
}
