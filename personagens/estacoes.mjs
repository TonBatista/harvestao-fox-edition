// Receitas de roupa. O perfil continua guardando somente as escolhas v1.
export const trajes=['Verão','Inverno','Chuva','Exploração'];
const paletas=[
 [['Safari','Cantil','e7d4b1','694959','b19467','8b6440','9c7955','69714b'],['Invertido','Cantil','86925c','bb996e','727647','785039','83603f','65808a']],
 [['Gorro','none','818454','514050','845477','725340','744e72','835577'],['Ushanka','none','795171','70543d','856348','654736','ac8153','8c643d']],
 [['Bucket','none','e7a83a','594561','825777','e2a037','815275','945947'],['Bucket','none','4b7458','656246','797a49','425343','53445c','795033']],
 [['Bone','Cantil','b19365','684657','bba174','80583d','775435','ac8646'],['Bone','Binoculo','808153','865b38','757645','6f492f','63412c','403d35']]
];
export function traje(i,face){
 const [hat,accessory,...rgb]=paletas[i][face==='F'?0:1];
 return {season:i+1,hat,accessory,outfit:['safari','field','rain','explorer'][i],fabric:'plain',trim:i===1?'scarf':'none',sleeve:i===1?0:1,pants:i===0?1:0,collar:.5,
 colors:Object.fromEntries(['top','pants','hat','boot','detail','accessory'].map((k,n)=>[k,'#'+rgb[n]]))};
}

// Máscaras em espaço de repouso acompanham os pesos e morphs da roupa.
function pattern(id,name){
 const stitched=`
 float u=seamP.x+.31*seamP.z;
 float grain=sin(98.*u+61.*y)*sin(193.*y-88.*u);
 float wash=sin(12.*u+4.*y)*cos(17.*y-7.*u);
 ink*=.95+.035*grain+.055*wash;
 `;
 const front='step(.085,seamP.z)';
 const fly=`if(seamP.z>.09){
  ink*=1.-.41*lineAt(x,.012,.004);
  if(x<.008 && abs(fract(y*12.)-.5)<.085)ink=vec3(.52,.32,.118);
 }`;
 let extra='';
 if(id==='Blusa')extra=fly+`
 if(y<.562||y>1.005)ink=lining*(.91+.13*sin(304.*u+sin(97.*y)));
 if(x>.065&&x<.213&&y<.737&&y>.569&&seamP.z>.10){
  ink=mix(ink,trimDye,.85);
  ink*=1.-.38*lineAt(y,.692,.005);
  if(abs(x-.139)<.011&&abs(y-.708)<.01)ink=vec3(.61,.40,.16);
 }
 ink*=1.-.12*lineAt(fract((y-.28*x*x)*7.2),.5,.052);`;
 else if(id==='Mangas')extra=`if(x>.445)ink=mix(trimDye,lining,.32+.12*sin(330.*x));`;
 else if(id==='RoupaSafari')extra=fly+`
 if(seamP.z>.1&&abs(x-.113)<.058&&y>.755&&y<.89){
 ink*=.89+.20*step(.85,y)-.30*lineAt(y,.852,.004);
 if(abs(x-.113)<.007&&abs(y-.865)<.007)ink=vec3(.50,.30,.1);}
 if(y<.605||x>.352)ink*=.79;`;
 else if(id==='RoupaChuva')extra=fly+`
 if(y<.464||x>.487|| (maleCut>.5&&y<.668))ink=mix(trimDye,ink,.11);
 if(seamP.z>.123&&abs(x-.142)<.084&&y>.496&&y<.652){
  ink*=.92;
  if(y>.607)ink=mix(trimDye,ink,.20);
  if(abs(x-.142)<.009&&abs(y-.628)<.009)ink=vec3(.71,.5,.21);
 }
 if(seamP.z>.14&&y>.803&&x<.106&&abs(x-.074-.065*(y-.8))<.005)ink=lining;`;
 else if(id==='RoupaExplorador')extra=`
 if(y<.604)ink*=.75;
 if(seamP.z>.11&&abs(x-.11)<.061&&y>.593&&y<.887){
 float k=fract((y-.605)*7.25);
 ink*=1.-.43*lineAt(k,.74,.045)-.20*lineAt(abs(x-.11),.051,.004);
 if(abs(k-.83)<.065&&abs(x-.11)<.009)ink=vec3(.56,.36,.16);
 }`;
 else if(id==='Calca')extra=`
 if(cut==2.)ink*=.98-.15*lineAt(y,.215,.006)+.034*sin(128.*x);
 if(cut==4.&&seamP.x>.11&&seamP.z>.074){
 float r=length(vec2(x-.178,y-.44));
 if(r<.031)ink=r>.024?vec3(.61,.38,.12):abs(x-.178+.32*(y-.44))<.004?vec3(.6,.09,.06):lining;
 }
 if(x>.135&&y>.36&&y<.513&&seamP.z>.048){
 ink*=.88+.18*step(.472,y)-.31*lineAt(y,.473,.005)-.27*lineAt(x,.145,.004);
 if(abs(x-.185)<.009&&abs(y-.485)<.009)ink=vec3(.35,.24,.11);}
 if(cut>2.5&&cut<3.5&&y<.35)ink=bootDye*(.91-.28*lineAt(y,.334,.009)+.09*step(.335,y));`;
 else if(id==='Botas')extra=`if(cut==3.)ink=bootDye*(y<.04?.46:.96);else if(y<.046)ink*=.68;else ink*=1.-.34*lineAt(y,.144,.005);`;
 else if(id==='ChapeuGorro')extra=`ink*=.91+.115*sin(u*240.+sin(y*93.)*1.7)*sin(y*104.);if(y<1.569)ink*=.87;`;
 else if(id==='ChapeuUshanka'&&name.includes('sherpa'))extra='ink=lining;';
 else if(id.startsWith('Chapeu'))extra=`
 if(cut==3.)ink*=1.-.45*lineAt(y,1.475,.004);if(y<1.556&&y>1.497)ink*=.64;
 ink*=1.-.26*lineAt(x,.143,.004)*${front};
 if(y<1.595)ink*=.99-.21*lineAt(y,1.55,.003);`;
 else return '';
 return stitched+extra;
}
export function stitch(T,m,id){
 const name=m.name.toLowerCase(),paint=pattern(id,name);
 if(!paint)return;
 const base=m.onBeforeCompile,key=m.customProgramCacheKey();
 const uniforms={cut:{value:0},maleCut:{value:0},trimDye:{value:new T.Color()},bootDye:{value:new T.Color()}};
 const shape=id==='ChapeuBone'||id==='ChapeuInvertido'?`
 if(cut>0.){
 float bill=smoothstep(.229,.293,abs(position.z))*(1.-smoothstep(1.56,1.62,position.y));
 transformed.z+=sign(position.z)*bill*.064;
 transformed.y+=.062*smoothstep(1.535,1.76,position.y)*(1.-bill)-.013*bill;
 }`:id==='ChapeuBucket'?`if(cut==3.) transformed.xz*=1.+.075*(1.-smoothstep(1.43,1.54,position.y));`:
 id==='Botas'?`if(cut==3.)transformed.y+=.059*smoothstep(.055,.18,position.y);`:
 id==='Calca'?`if(cut==3.){
 float shaft=1.-smoothstep(.332,.361,position.y);
 transformed.x+=(position.x-sign(position.x)*.15)*.10*shaft;
 transformed.z+=position.z*.14*shaft;
 }`:'';
 m.customProgramCacheKey=()=>key+'-linha-'+id+(name.includes('sherpa')?'la':'');
 m.onBeforeCompile=s=>{
  base.call(m,s);
  Object.assign(s.uniforms,uniforms);
  s.vertexShader='varying vec3 seamP;uniform float cut;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nseamP=position;')
   .replace('#include <skinning_vertex>',`${shape}
   #include <skinning_vertex>`);
  s.fragmentShader=`varying vec3 seamP;uniform float cut;uniform float maleCut;uniform vec3 trimDye,bootDye;
 float lineAt(float a,float b,float w){return 1.-smoothstep(.35*w,1.6*w,abs(a-b));}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(cut>0.){vec3 ink=diffuseColor.rgb;float x=abs(seamP.x),y=seamP.y;
 vec3 lining=vec3(.76,.62,.433)*(.92+.1*sin(290.*x)*cos(220.*y));
 ${paint}
 diffuseColor.rgb=ink;}`);
 };
 return o=>{
  uniforms.cut.value=o.season||0;uniforms.maleCut.value=Number(o.face==='M');
  uniforms.trimDye.value.set(o.colors.detail);uniforms.bootDye.value.set(o.colors.boot);
 };
}

// Só os índices de faces totalmente cobertas mudam. Os buffers continuam compartilhados.
const trims=new WeakMap();
export function underCap(T,g,slot){
 if(!g.index||slot===undefined)return g;
 if(trims.has(g))return trims.get(g);
 const p=g.attributes.position,d=g.morphAttributes.position[slot],idx=g.index.array,out=[];
 function covered(i){
  const x=p.getX(i)+d.getX(i),z=p.getZ(i)+d.getZ(i)-.056,y=p.getY(i)+d.getY(i);
  return y>1.535&&y<1.717&&x*x+z*z<.077;
 }
 for(let k=0;k<idx.length;k+=3)if(!(covered(idx[k])&&covered(idx[k+1])&&covered(idx[k+2])))out.push(idx[k],idx[k+1],idx[k+2]);
 const shell=new T.BufferGeometry();
 for(const [k,v] of Object.entries(g.attributes))shell.setAttribute(k,v);
 shell.morphAttributes=g.morphAttributes;shell.morphTargetsRelative=true;shell.setIndex(out);
 trims.set(g,shell);return shell;
}
