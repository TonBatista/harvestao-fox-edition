import * as T from '../three.module.js';
import {packWeights,rawTonWeights,REST} from './weights.js?v=3';

const v=a=>new T.Vector3(...a), clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
const s=T.MathUtils.smoothstep,TAU=Math.PI*2,roundGeometry=new T.SphereGeometry(1,14,10);
function signedWrap(v){return Math.atan2(Math.sin(v),Math.cos(v));}
const fabricNoise=(i,j)=>Math.sin(i*71.23+j*59.2)*Math.sin(j*14.13-i*17.52);
const materialPalette={
 seam:'#9a754f',lining:'#d7baa0',binding:'#4c493a',wood:'#79593c',antiqued:'#b29761',deep:'#62452d',
 braidTie:'#a4785c',rib:'#827b61',straw:'#b69b60',flax:'#d3b981'
};
const materials=new Map();
export function stitchedFabric(color,kind='linen'){
 const m=new T.MeshStandardMaterial({color,roughness:kind==='button'?.62:.86,metalness:kind==='button'?.19:0,vertexColors:true});
 m.name='Harvestão · '+kind;
 m.customProgramCacheKey=()=> 'fox-tailored-pbr-1:'+kind;
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 foxClothBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nfoxClothBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 foxClothBind;
 float foxClothNoise(vec3 p){
   return sin(dot(p,vec3(12.32,17.92,7.53)))*sin(dot(p,vec3(-4.8,9.18,15.9)));
 }
 `).replace('#include <color_fragment>',`#include <color_fragment>
  vec3 c=foxClothBind;
  float d=max(max(fwidth(c.x),fwidth(c.y)),fwidth(c.z));
  float weave=sin(c.y*407.0+sin(c.z*72.0)*1.3)*sin(c.x*342.0+c.z*291.0);
  float flecks=foxClothNoise(c*vec3(9.0,18.0,9.0));
  diffuseColor.rgb*=1.0+foxClothNoise(c*1.1)*.057+flecks*.027+weave*.062*(1.0-smoothstep(.001,.009,d));
  `);
 };
 return m;
}
const trim=(kind)=>{if(!materials.has(kind))materials.set(kind,stitchedFabric(materialPalette[kind]||kind,kind==='antiqued'?'button':kind));return materials.get(kind);};
function sourceIntersections(source,profile,steps){
 // Sample the supplied sculpt itself. Exclude backpack and sleeve geometry;
 // the shell drapes just outside native cloth instead of replacing it with
 // a cylinder or leaving baked overalls buried inside a rigid primitive.
 const p=source.attributes.position,origin=new T.Vector3(),d=new T.Vector3(),q=new T.Vector3(),ray=new T.Ray(),tri=new T.Triangle();
 const ranges=profile.map(([y])=>[]);
 const L=source.index.count;
 for(let k=0;k<L;k+=3){
  const a=source.index.getX(k),b=source.index.getX(k+1),c=source.index.getX(k+2);
  const ay=p.getY(a),by=p.getY(b),cy=p.getY(c),low=Math.min(ay,by,cy),high=Math.max(ay,by,cy);
  for(let j=0;j<profile.length;j++)if(profile[j][0]>=low&&profile[j][0]<=high)ranges[j].push([a,b,c]);
 }
 return profile.map(([y,rx,rf,rb,cz=.018,fl=0],j)=>{
  origin.set(0,y,cz);
  return Array.from({length:steps+1},(_,k)=>{
   const a=k/steps*TAU,c=Math.cos(a),sin=Math.sin(a);d.set(sin,0,c);ray.set(origin,d);
   const ideal=1/Math.hypot(sin/rx,c/(c>0?rf:rb));let scan=0;
   if(fl!==2)for(const id of ranges[j]){
    const [u,w,z]=id;tri.a.fromBufferAttribute(p,u);tri.b.fromBufferAttribute(p,w);tri.c.fromBufferAttribute(p,z);
    if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,q))continue;
    const r=q.distanceTo(origin);
    if((Math.abs(q.x)>.272&&Math.abs(sin)>.60)||q.z<-.191&&c<-.27||r>ideal+.048||r<ideal*.63)continue;
    scan=Math.max(scan,r);
   }
   const rad=clamp(mix(ideal,Math.max(ideal,scan+.012),.74),ideal,ideal+.044);
   return rad;
  });
 });
}
function curvature(u,a,weight){
 const dart=Math.exp(-25*signedWrap(a-.94)**2)*(Math.sin(5.6*Math.PI*u+2*a)+.26)*.010;
 const seam=Math.exp(-21*signedWrap(a+1.06)**2)*(Math.sin(8.1*u+2.4*a)*.008);
 const pleat=weight*(Math.sin(a*9+.66*Math.sin(a*3)*u)*.70+Math.sin(a*17-.39*u)*.19+Math.cos(a*4)*.22)*(1-u)**1.88;
 const lower=.010*Math.cos(a*5+.41)*Math.exp(-8*u);
 return dart+seam+pleat+lower;
}
function colorFor(a,u,piece,i,j){
 const seam=Math.exp(-Math.pow(Math.min(Math.abs(signedWrap(a-Math.PI*.55)),Math.abs(signedWrap(a+Math.PI*.55))),2)*125);
 const top=s(u,.05,.64), folds=.045*Math.sin(a*8+u*8)+.032*Math.sin(a*19-u*13), pigment=.91+.10*top+.05*Math.cos(a-.32)+folds+fabricNoise(i,j)*.028-seam*.06;
 return [pigment*(1+.019*Math.sin(u*5+a)),pigment,pigment*(1-.032*Math.cos(a+u))];
}
function buffered(p,col,uv,indices){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function panel(source,profile,{sectors=52,fold=.0,sample=true,a0=-Math.PI,a1=Math.PI,clothOffset=0,id='body'}={}){
 const p=[],col=[],uv=[],ix=[],curves=sample?sourceIntersections(source,profile,sectors):null;
 const arcs=[];
 for(let j=0;j<profile.length;j++){
  const [y,rx,rf,rb,cz=.018]=profile[j],progress=j/(profile.length-1),loop=[];
  for(let i=0;i<=sectors;i++){
   const u=i/sectors,a=mix(a0,a1,u),sin=Math.sin(a),c=Math.cos(a);
   const radius=1/Math.hypot(sin/rx,c/(c>0?rf:rb)),mapped=Math.round(((a+TAU)%TAU)/TAU*sectors);
   const drape=(curves?.[j][mapped]||radius)+curvature(progress,a,fold)+clothOffset;
   const q=[sin*drape,y+.008*Math.cos(4*a)*Math.exp(-7*progress),cz+c*drape];p.push(...q);loop.push(q);col.push(...colorFor(a,progress,id,i,j));uv.push(u,progress);
   if(i&&j){const b=j*(sectors+1)+i;ix.push(b-sectors-2,b-sectors-1,b,b-sectors-2,b,b-1);}
  }
  arcs.push(loop);
 }
 return {geometry:buffered(p,col,uv,ix),arcs};
}
function pipe(points,r1,r2=r1,{segments=22,sides=9,crease=0}={}){
 const spline=new T.CatmullRomCurve3(points.map(v)),p=[],col=[],uv=[],idx=[],side=new T.Vector3(),binormal=new T.Vector3(),tmp=new T.Vector3(),up=new T.Vector3(0,0,1);
 for(let j=0;j<=segments;j++){
  const t=j/segments,b=spline.getPointAt(t),d=spline.getTangentAt(t).normalize();side.crossVectors(d,up).normalize();
  if(side.lengthSq()<.02){side.set(1,0,0).addScaledVector(d,-d.x).normalize();}
  binormal.crossVectors(d,side).normalize();
  const shape=Math.pow(Math.max(.003,Math.sin(Math.PI*t)),crease===.035?.073:.27);
  const radiusX=(typeof r1==='function'?r1(t):r1)*shape,radiusY=(typeof r2==='function'?r2(t):r2)*shape;
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU,loc=1+crease*Math.sin(7*a+t*23);
   tmp.copy(b).addScaledVector(side,Math.sin(a)*radiusX*loc).addScaledVector(binormal,Math.cos(a)*radiusY*loc);
   p.push(tmp.x,tmp.y,tmp.z);
   const c=.83+.16*Math.sin(a)*Math.sin(a)+.10*t+.038*Math.sin(11*a+t*22);col.push(c,c,c);uv.push(i/sides,t);
   if(i&&j){const k=j*(sides+1)+i;idx.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1);}
  }
 }
 return buffered(p,col,uv,idx);
}
const stitch=(points,r=.003)=>pipe(points,r,r*.9,{segments:19,sides:5});
function fitted(parent,geometry,material,name,skeleton,bind,policy){
 const p=geometry.attributes.position,b=new Uint16Array(p.count*4),w=new Float32Array(b.length);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=policy?.(x,y,z)??rawTonWeights(x,y,z),q=packWeights(r);b.set(q.bones,i*4);w.set(q.weights,i*4);
 }
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(b,4));geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));
 const m=new T.SkinnedMesh(geometry,material);m.name=name;m.castShadow=!/costura|linha-|pes-ponto|botao|fita|gola|viés|barra-bordada/.test(name);m.frustumCulled=false;parent.add(m);m.bind(skeleton,bind);return m;
}
function torso(x,y,z){
 const r=rawTonWeights(x,y,z);r.fill(0);const joint=.34*s(Math.abs(x),.174,.287)*s(y,.666,.908);
 r[0]=1-joint;r[x<0?16:17]=joint;return r;
}
function skirt(x,y,z){
 const r=rawTonWeights(x,y,z);r.fill(0);
 const lift=(1-s(y,.222,.72))*.59,side=s(x,-.175,.175),strength=(.79-.28*Math.exp(-20*x*x))*lift;
 r[0]=1-strength;r[4]=strength*(1-side);r[7]=strength*side;
 // Follow a bit of knee flex near the hem so running never kicks through the
 // dress, while weight through the middle anchors both sides to one waist.
 const sh=(1-s(y,.24,.36))*.22;
 r[5]=r[4]*sh;r[4]-=r[5];r[8]=r[7]*sh;r[7]-=r[8];
 return r;
}
function sleeveWeights(x,y,z){
 const r=rawTonWeights(x,y,z),left=x<0,arm=left?2:3,elbow=left?10:11,guide=left?14:15,shoulder=left?16:17;
 r.fill(0);const u=s(y,.651,.867),shoulderJoin=s(y,.872,1.01)*(1-s(Math.abs(x),.23,.42)),guideMix=(1-s(Math.abs(y-.789),.010,.079))*.52;
 r[0]=shoulderJoin*.42;r[shoulder]=shoulderJoin*.58;r[guide]=(1-shoulderJoin)*guideMix;
 r[arm]=u*(1-shoulderJoin)*(1-guideMix);r[elbow]=(1-u)*(1-shoulderJoin)*(1-guideMix);return r;
}
const SHIRT=[
 [.576,.220,.213,.148,.029],[.590,.245,.232,.152,.027],[.615,.255,.244,.169,.022],[.651,.254,.238,.167,.028],[.689,.253,.246,.171,.028],[.733,.250,.249,.181,.022],[.775,.248,.256,.186,.017],[.827,.245,.246,.187,.018],[.881,.242,.240,.187,.019],[.930,.235,.222,.173,.023],[.984,.212,.198,.156,.031],[1.019,.184,.174,.133,.032],[1.058,.144,.144,.107,.034],[1.087,.116,.125,.101,.034]];
const COAT=[
 [.466,.242,.220,.159,.031],[.479,.260,.233,.164,.033],[.510,.266,.240,.171,.034],[.554,.267,.245,.175,.034],[.606,.268,.253,.176,.030],[.663,.267,.253,.177,.023],[.712,.263,.252,.190,.020],[.771,.257,.260,.192,.019],[.827,.258,.259,.194,.018],[.899,.254,.252,.191,.019],[.957,.235,.216,.166,.025],[1.01,.201,.192,.148,.026],[1.047,.169,.166,.122,.028],[1.096,.120,.129,.105,.035]];
const BODICE=[
 [.630,.237,.216,.157,.033],[.661,.237,.213,.154,.029],[.705,.231,.218,.165,.027],[.756,.232,.225,.171,.023],[.811,.240,.246,.179,.014],[.861,.243,.245,.175,.016],[.912,.238,.240,.179,.013],[.956,.225,.215,.161,.024],[.996,.197,.193,.148,.031],[1.034,.174,.162,.132,.033],[1.069,.131,.139,.115,.035],[1.093,.107,.125,.100,.035]];
const HEM=[
 [.268,.339,.288,.249,.061],[.284,.351,.299,.254,.064],[.315,.348,.297,.254,.064],[.352,.337,.289,.244,.067],[.394,.320,.278,.240,.062],[.441,.299,.262,.216,.054],[.486,.280,.248,.203,.047],[.535,.263,.237,.186,.044],[.579,.249,.227,.177,.036],[.618,.240,.219,.167,.035],[.667,.237,.219,.161,.031],[.693,.237,.219,.161,.027]];
function collar(g,fit,variant){
 const m=variant==='winter'?trim('lining'):variant==='dress'?trim('#89545e'):trim('#b6a18a'),m2=variant==='dress'?trim('#c68f97'):trim('#d7bc92');
 for(const a of [-1,1]){
  fit(g,pipe([[a*.106,1.087,.142],[a*.146,1.057,.171],[a*.151,1.011,.202],[a*.099,.975,.227],[a*.031,.938,.249]],.015,.010,{segments:20,sides:8,crease:.06}),m,'gola-debruada-'+a,torso);
  fit(g,stitch([[a*.113,1.099,.142],[a*.150,1.063,.169],[a*.153,1.018,.209],[a*.100,.98,.237]],.0038),m2,'costura-de-gola-'+a,torso);
 }
}
function ornament(geometry,position,scale){
 const g=geometry.clone();g.scale(...scale);g.translate(...position);
 const count=g.attributes.position.count,color=new Float32Array(count*3).fill(1);g.setAttribute('color',new T.Float32BufferAttribute(color,3));return g;
}
function entries(outfit,fit,profile,materials,variant){
 const winter=variant==='winter',dress=variant==='dress', cloth=materials[variant],front=[];
 for(let i=2;i<profile.length-3;i++){
  const [y,rx,rf,rb,cz]=profile[i];front.push([.006,y,rf+cz+.019]);
 }
 if(!winter&&!dress){
  const pocket=[[.043,.847,.271],[.132,.841,.246],[.145,.803,.247],[.134,.770,.255],[.060,.769,.273],[.043,.800,.278],[.043,.847,.271]];
  fit(outfit,stitch(pocket,.0041),trim('#b69168'),'bolso-camisa-contorno',torso);
  fit(outfit,pipe([[.041,.849,.274],[.089,.844,.272],[.133,.842,.249]],.007,.0035),cloth,'bainha-do-bolso',torso);
 }
 if(!dress){
  // Buttonhole strip lies flat against arched chest, not in front of the vest.
  fit(outfit,pipe(front,t=>.012+.006*Math.sin(t*Math.PI),.006,{segments:27,sides:8}),cloth,'carcela-fechada',torso);
  for(let i=1;i<front.length-1;i++){
   if(i%2&&!winter)continue;const b=front[i];
   fit(outfit,ornament(roundGeometry,[.015,b[1],b[2]+.004],[.011,.012,.006]),trim(winter?'antiqued':'wood'),'botao-vestido-'+i,torso);
   fit(outfit,stitch([[.010,b[1]-.003,b[2]+.010],[.015,b[1],b[2]+.011],[.019,b[1]+.003,b[2]+.010]],.0018),trim('deep'),'linha-do-botao-'+i,torso);
  }
 }
 for(const side of [-1,1]){
  const z=side*(winter?.121:.105);
  const seamPoints=(winter?[[z,.701,.229],[z+side*.026,.715,.222],[z+side*.050,.747,.201],[z+side*.068,.771,.180]]:[[z-.015*side,.827,.251],[z+.021*side,.829,.217],[z+.066*side,.816,.172]]);
  if(winter){
   fit(outfit,pipe(seamPoints.map(([x,y,z])=>[x,y,z+.016]),.012,.007,{segments:20,sides:8}),cloth,'boca-do-bolso-'+side,torso);
   fit(outfit,stitch(seamPoints.map(([x,y,z])=>[x,y+.006,z+.020]),.0034),trim('seam'),'linha-do-bolso-'+side,torso);
  }
 }
}
export function tailoredWardrobe(parent,mesh) {
 const root=new T.Group();root.name='fox-novo-guarda-roupa';parent.add(root);
 const fit=(g,geo,mat,n,w)=>fitted(g,geo,mat,n,mesh.skeleton,mesh.bindMatrix,w), origin=mesh.geometry;
 const fabrics={shirt:stitchedFabric('#e8d3ae','linho cru'),winter:stitchedFabric('#4f6760','sarja pesada'),dress:stitchedFabric('#ab727d','algodão tingido'),apron:stitchedFabric('#e3ca9f','avental'),rag:stitchedFabric('#aa8867','lona cozida')};
 const [shirt,winter,dress]=['camisa-camponesa-com-pregas','casaco-de-inverno-forrado','vestido-de-campo-com-avental'].map(name=>{const g=new T.Group();g.name=name;root.add(g);return g;});
 const makeBody=(g,name,material,p,f)=>fit(g,panel(origin,p,{fold:f,id:name}).geometry,material,name,torso);
 makeBody(shirt,'camisa-corpo-e-barra',fabrics.shirt,SHIRT,.009);
 makeBody(winter,'casaco-quadril-e-capuz',fabrics.winter,COAT,.011);
 makeBody(dress,'vestido-fitted-bodice',fabrics.dress,BODICE,.006);
 const skirtArt=panel(origin,HEM,{fold:.024,sample:false,id:'saia'});
 fit(dress,skirtArt.geometry,fabrics.dress,'saia-com-gomos',skirt);
 const bottom=skirtArt.arcs[1],centerSeam=skirtArt.arcs[2];
 fit(dress,stitch(bottom.map(([x,y,z])=>[x*1.015,y,z*1.015]),.0055),trim('lining'),'barra-bordada',skirt);
 fit(dress,stitch(centerSeam,.0035),trim('seam'),'pes-ponto-da-barra',skirt);
 const apronProfile=HEM.slice(2,-1).map(([y,x,f,b,z])=>[y+.011,x+.010,f+.002,b,z+.026]);
 fit(dress,panel(origin,apronProfile,{sample:false,a0:-.59,a1:.56,clothOffset:.024,fold:.016,sectors:28,id:'avental'}).geometry,fabrics.apron,'avental-franzido',skirt);
 fit(dress,pipe([[-.186,.663,.201],[-.094,.668,.250],[0,.673,.268],[.102,.670,.251],[.190,.664,.199]],.012,.006),trim('lining'),'viés-do-avental',torso);
 fit(dress,pipe([[.04,.669,.269],[.099,.70,.259],[.133,.67,.251],[.099,.654,.265],[.04,.669,.269]],.011,.007),fabrics.apron,'laço-de-cintura',torso);
 fit(dress,pipe([[.040,.671,.280],[.016,.629,.29],[.029,.58,.290]],t=>.013-t*.004,.007),fabrics.apron,'fita-solta-na-cintura',skirt);
 collar(shirt,fit,'shirt');collar(winter,fit,'winter');collar(dress,fit,'dress');
 entries(shirt,fit,SHIRT,fabrics,'shirt');entries(winter,fit,COAT,fabrics,'winter');entries(dress,fit,BODICE,fabrics,'dress');
 for(const [g,mat,long,name] of [[winter,fabrics.winter,true,'sarja']]){
  for(const side of [-1,1]){
   const loc=path=>path.map(([x,y,z])=>[x*side,y,z]);
   const points=loc([[.191,1.012,.051],[.247,.947,.042],[.289,.887,.052],[.342,.829,.066],[.378,.786,.079],...(long?[[.417,.741,.078],[.461,.688,.099],[.489,.655,.112]]:[[.402,.762,.083]])]);
   const r=t=>mix(.112,.083,t)*(.98+.049*Math.sin(t*16)+.026*Math.sin(t*29));
   // Cuff ends overlap the baked shirt half a centimeter. The shaped sleeve
   // is skinned across the elbow; it meets the torso inside a single saddle.
   fit(g,pipe(points,r,t=>r(t)*.90,{segments:30,sides:16,crease:.035}),mat,'manga-esculpida-'+name+'-'+side,sleeveWeights);

  }
 }
 // Accessories share the garment's joints, including the shoulder seam of the satchel.
 const accessories=['bandana','pendant','satchel'].map(id=>{const g=new T.Group();g.name='acessorio-'+id;root.add(g);return g;});
 const [bandana,pendant,satchel]=accessories;
 const band=stitchedFabric('#b16b56','lenço');
 fit(bandana,pipe([[-.138,1.077,.115],[-.076,1.065,.167],[.002,1.052,.196],[.089,1.069,.156],[.137,1.081,.109]],.022,.017),band,'lenço-de-pescoço',torso);
 fit(bandana,pipe([[.056,1.061,.213],[.061,1.028,.209],[.009,.979,.225],[-.040,.957,.228]],t=>.034*(1-t*.7),.012),band,'ponta-de-lenço',torso);
 fit(pendant,stitch([[-.126,1.090,.126],[-.095,1.022,.205],[.012,.964,.270],[.115,1.033,.194],[.141,1.09,.127]],.005),trim('antiqued'),'corrente',torso);
 fit(pendant,ornament(roundGeometry,[.012,.959,.275],[.023,.027,.009]),trim('antiqued'),'pingente',torso);
 fit(satchel,pipe([[-.203,1.051,.133],[-.159,.966,.214],[-.017,.882,.280],[.115,.798,.263],[.233,.690,.163]],.021,.011),fabrics.rag,'alça-de-bolsa',torso);
 fit(satchel,ornament(roundGeometry,[.236,.646,.093],[.096,.119,.078]),fabrics.rag,'corpo-de-bolsa',torso);
 fit(satchel,pipe([[.171,.699,.132],[.204,.715,.150],[.266,.710,.158],[.302,.678,.128]],.025,.017),fabrics.rag,'aba-da-bolsa',torso);
 fit(satchel,ornament(roundGeometry,[.251,.702,.169],[.015,.015,.007]),trim('antiqued'),'fecho-de-bolsa',torso);
 return {shirt,winter,dress,accessories,fabrics:{shirt:fabrics.shirt,shell:fabrics.winter,skirt:fabrics.dress}};
}
