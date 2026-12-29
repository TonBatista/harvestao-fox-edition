import * as T from './three.module.js';


const ivory='#ffe6b4', blue='#214762', copper='#287474', wine='#aa4533';
function lettering(k,g,text,y,z,w,h,bg){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
 const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,96);
 ctx.strokeStyle=ctx.fillStyle='#ffefc8';ctx.lineWidth=3;ctx.strokeRect(6,6,500,84);
 ctx.textAlign='center';ctx.font='bold 63px sans-serif';ctx.fillText(text,256,71,470);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:tex}),geo=new T.PlaneGeometry(w,h);
 const sign=new T.Mesh(geo,mat);sign.position.set(0,y,z);g.add(sign);
 k.onDispose(()=>{geo.dispose();mat.dispose();tex.dispose()});
}
function pediment(k,g,y,z,w,h,color){
 const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false});
 k.mesh(g,geo,color,0,y,z);k.onDispose(()=>geo.dispose());
 for(const s of [-1,1])k.beam(g,ivory,[s*(w/2+.1),y,z+.15],[0,y+h+.05,z+.15],.08,'stone');
}
export function civic(k,x,z,hall){
 const g=new T.Group();g.position.set(x,0,z);k.fixed.add(g);
 const paint=hall?'#ecb565':'#ccd8d2',trim=hall?copper:blue;
 const box=(c,a,b,d,w,h,l,m='plain')=>k.box(g,c,a,b,d,w,h,l,m);
 k.solid(x,z,7.2,4.6);
 box(paint,0,1.61,0,7,3.22,4.4);
 box('#887565',0,.26,0,7.15,.52,4.51,'stone');
 box(trim,0,2.91,0,7.14,.29,4.54);
 box(ivory,0,3.2,0,7.42,.18,4.74,'stone');
 box('#675146',0,1.23,2.25,1.42,2.29,.14,'wood');
 for(const s of [-1,1]){
  box('#60847f',s*.32,1.72,2.34,.52,.96,.05);
  for(const i of [1.57,2.76]){
   const u=s*i;
   box(ivory,u,1.61,2.24,.99,1.8,.14);
   box(trim,u,1.61,2.33,.79,1.58,.09);
   for(const side of [-1,1])for(const y of [1.28,1.99])
    box(y<1.4?'#497276':'#94bbba',u+side*.18,y,2.385,.3,.61,.03);
   box(ivory,u,.75,2.38,1.04,.13,.34,'stone');
  }
  for(const d of [-1.22,.2,1.55]){
   box(trim,s*3.51,1.68,d,.11,1.67,.94);
   box('#78a3a5',s*3.58,1.68,d,.05,1.42,.73);
   box(ivory,s*3.61,1.68,d,.05,1.48,.065);
  }
  if(hall){
   box(ivory,s*3.42,1.67,2.25,.28,3,.26);
   box('#ae5336',0,3.72,s*1.15,7.23,.15,2.49,'clay').rotation.x=s*.32;
   for(let i=-13;i<=13;i++)box('#ca6b46',i*.27,3.81,s*1.15,.053,.045,2.45,'clay').rotation.x=s*.32;
  }else{
   box(blue,s*3.52,3.52,0,.16,.58,4.55);
   box(blue,0,3.52,s*2.2,7,.58,.15);
  }
 }
 if(hall){
  box(ivory,0,3.12,3.77,7.51,.6,.32);
  pediment(k,g,3.42,3.64,7.46,1.19,'#df9755');
  lettering(k,g,'PREFEITURA',3.11,3.95,3.55,.58,copper);
  k.ball(g,ivory,0,3.92,3.87,.34,.34,.07);
  k.ball(g,copper,0,3.92,3.94,.24,.24,.04);
 }else{
  box('#637c86',0,3.32,0,6.91,.12,4.19);
  box(blue,0,3.1,3.77,7.56,.62,.32);
  lettering(k,g,'POLÍCIA',3.1,3.95,2.65,.6,blue);
  for(const s of [-1,1])for(let i=0;i<7;i++)
   box(i%2?blue:ivory,s*(1.63+i*.29),3.1+(i%2?.11:-.11),3.94,.29,.22,.03);
  k.cyl(g,blue,2.56,4.54,-1,.038,2.4);
  for(let i=0;i<3;i++)box(blue,2.56,5.12+i*.22,-1,.93-i*.19,.035,.035);
 }
}
export function storefront(k,g,bread){
 const trim=bread?wine:copper;
 k.box(g,bread?'#f1ad57':'#f2aba5',0,2.56,1.45,3.42,.91,.2);
 k.box(g,ivory,0,3.02,1.45,3.62,.14,.37);
 if(bread)pediment(k,g,3.07,1.37,3.49,.78,wine);
 else for(let i=-2;i<=2;i++)k.ball(g,i%2?ivory:'#e38f89',i*.59,3.07,1.47,.32,.32,.15);
 lettering(k,g,bread?'PADARIA':'SORVETERIA',2.55,1.57,3.14,.68,trim);
}
export function matriz(k,g){
 const wall='#ffda8a';
 k.box(g,wall,0,1.98,2.31,5.14,3.96,.25);
 for(const s of [-1,1]){
  for(const a of [.86,2.42])k.box(g,ivory,s*a,2,2.5,.23,4,.32,'stone');
  if(s>0){
   k.box(g,copper,1.61,1.87,2.48,.63,1.61,.1);
   k.ball(g,copper,1.61,2.66,2.48,.315,.35,.06);
   k.box(g,ivory,1.61,2,2.55,.055,1.89,.06);
  }
 }
 k.box(g,ivory,0,3.82,2.48,5.37,.21,.37);
 pediment(k,g,3.93,2.31,5.15,1.18,wall);
 for(const [r,c,z] of [[.44,ivory,2.51],[.32,copper,2.6]])k.ball(g,c,0,3.19,z,r,r,.08);
 k.box(g,'#734530',0,1.1,2.48,1.25,2.2,.14,'wood');
 k.ball(g,'#734530',0,2.18,2.48,.63,.56,.08);
 for(let j=0;j<=12;j++){
  const a=Math.PI*j/12;
  k.box(g,ivory,.72*Math.cos(a),2.16+.68*Math.sin(a),2.58,.17,.2,.18).rotation.z=a;
 }
 k.box(g,copper,0,5.33,2.45,.08,.82,.08);
 k.box(g,copper,0,5.51,2.45,.49,.08,.08);
}
export function beacon(k,z,base=0){
 const g=new T.Group();k.fixed.add(g);g.position.set(11,base,z);
 const ring=(c,y,r,h)=>k.cyl(g,c,0,y,0,r,h);
 for(let i=0;i<5;i++){
  const geo=new T.CylinderGeometry(.95-(i+1)*.076,.95-i*.076,.9,20);
  k.mesh(g,geo,i%2?wine:'#f9e1b9',0,.72+i*.9,0,1,1,1,'plain');
  k.onDispose(()=>geo.dispose());
 }
 ring('#766353',.39,1.04,.42);ring(blue,4.77,1.08,.19);ring(ivory,4.6,.78,.19);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8;
  k.cyl(g,blue,Math.cos(a),5.15,Math.sin(a),.021,.68);
  k.beam(g,blue,[Math.cos(a),5.47,Math.sin(a)],[Math.cos(a+Math.PI/8),5.47,Math.sin(a+Math.PI/8)],.027);
  if(i%2===0)k.cyl(g,blue,.53*Math.cos(a),5.43,.53*Math.sin(a),.043,1.28);
 }
 ring(blue,5.02,.59,.34);ring(blue,6,.76,.14);
 const roof=new T.ConeGeometry(.84,.62,12);
 k.mesh(g,roof,copper,0,6.36,0);k.onDispose(()=>roof.dispose());
 ring('#bf8034',6.72,.055,.42);
 const lamp=k.cyl(k.dynamic,ivory,11,5.59+base,z,.45,.77);
 lamp.material=new T.MeshBasicMaterial({color:0xffd776});
 k.animate((dt,t)=>lamp.material.color.setRGB(1,.54+.35*Math.max(0,Math.cos(2*t))**8,.18));
 k.onDispose(()=>lamp.material.dispose());
 for(let i=0;i<3;i++)k.box(g,blue,0,1.1+i*1.75,.93-i*.14,.23,.38,.09);
 k.box(g,'#62402d',-.91,1,0,.14,1.35,.62,'wood');
}

export function veranda(k,g,id){
 const family=id==='familia',boat=id==='tome';
 const paint=family?copper:boat?wine:blue;
 const box=(c,x,y,z,w,h,d)=>k.box(g,c,x,y,z,w,h,d);
 if(family||boat){
  const u=family?0:-.65,w=family?4.84:2.96;
  box(paint,u,2.39,2.13,w,.11,1.14).rotation.x=.26;
  box(ivory,u,2.21,2.68,w,.14,.11);
  for(const s of [-1,1]){
   const a=u+s*(w*.5-.12);
   box(ivory,a,1.16,2.54,.105,2.28,.11);
   box(paint,a,.37,2.54,.19,.74,.19);
   k.beam(g,paint,[a,1.79,2.54],[a-s*.48,2.24,2.54],.043);
  }
 }else{
  pediment(k,g,2.58,1.99,4.75,1.19,'#79adbe');
  k.ball(g,ivory,0,3.04,2.2,.32,.32,.07);
  k.ball(g,blue,0,3.04,2.26,.24,.24,.04);
 }
 if(!family){
  box('#ba6b43',-1.49,3.54,-.8,.6,1.55,.6);
  box(ivory,-1.49,4.26,-.8,.74,.17,.74);
 }
 box(paint,1.29,.96,2.12,1.46,.26,.39);
 for(let i=0;i<7;i++)k.ball(g,i%3?'#719047':family?'#fdba6b':'#de6763',.72+i*.19,1.14+.05*Math.sin(i),2.18,.14,.15,.11);
}
