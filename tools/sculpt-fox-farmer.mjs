/** Artist-authored sculpt generator. No photo-projective face geometry. */
import fs from 'node:fs';
import * as T from '../three.module.js';
import {generateBraids,encode,geom} from './replace-female-braids.mjs';
const PI=Math.PI,TAU=PI*2, V=(x,y,z)=>new T.Vector3(x,y,z),mix=T.MathUtils.lerp;
const C=hex=>new T.Color(hex).toArray(),shade=(c,f)=>c.map(x=>x*f),blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const lerps=(x,a,b)=>x<a?0:x>b?1:(x-a)/(b-a);
const sm=(x,a,b)=>{const k=lerps(x,a,b);return k*k*(3-2*k)};
const skin=C('#edb790'),cheek=C('#e69a80'),skinDark=C('#c98368'),creaml=C('#ffefde'),hair=C('#dca54e'),hairDark=C('#b77b39'),hairLight=C('#edc36b'),brown=C('#633d2b'),sable=C('#322620'),olive=C('#8b8a58'),oliveShadow=C('#666747'),oliveEdge=C('#9a9563'),brass=C('#b8a071');
const rigid={b:[1,0,0,0],w:[255,0,0,0]};
let serial=0;
function add(g,p,n,c,wt=rigid){g.vertices.push({p:p.toArray(),n:n.clone().normalize().toArray(),c,b:wt.b,w:wt.w,key:'s'+serial++});}
function part(g,geo,color,wt=rigid){
 const idx=geo.index,a=geo.attributes.position,n=geo.attributes.normal,i=g.vertices.length;
 for(let j=0;j<a.count;j++){
  const p=new T.Vector3().fromBufferAttribute(a,j),q=new T.Vector3().fromBufferAttribute(n,j);
  add(g,p,q,typeof color==='function'?color(p,q):color,wt);
 }
 const dst=g.triangles;for(let j=0;j<idx.count;j++)dst.push(i+idx.getX(j));geo.dispose();
}
function ball(g,p,s,col,rot=0,w=rigid,n=12,ny=8){
 const m=new T.SphereGeometry(1,n,ny);m.scale(s[0],s[1],s[2]);if(rot)m.rotateZ(rot);
 m.translate(...p);part(g,m,col,w);
}
function geo(p,indices){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function interpolate(rows,y,k){
 let j=rows.findIndex(r=>r[0]>=y)-1;if(j<0)j=y<=rows[0][0]?0:rows.length-2;
 const a=rows[j],b=rows[j+1],p=rows[Math.max(0,j-1)],q=rows[Math.min(rows.length-1,j+2)],d=b[0]-a[0],t=lerps(y,a[0],b[0]), A=(b[k]-p[k])/(b[0]-p[0]),B=(q[k]-a[k])/(q[0]-a[0]);
 return (2*t**3-3*t*t+1)*a[k]+(t**3-2*t*t+t)*d*A+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*d*B;
}
// z profile references the approved torso: cheeks wide and soft at the front,
// skull round at the back, and the chin nests into its original collar.
const profile=[
 [1.120,.025,.016,.123],[1.139,.096,.062,.109],[1.161,.155,.114,.084],[1.200,.205,.156,.070],
 [1.254,.255,.185,.064],[1.312,.279,.207,.063],[1.380,.281,.224,.064],[1.456,.271,.225,.062],
 [1.522,.255,.216,.054],[1.587,.223,.188,.055],[1.648,.161,.140,.054],[1.688,.096,.091,.054],[1.709,.007,.010,.054]
];
const gauss=(v,k)=>Math.exp(-((v/k)**2));
function front(x,y){
 const cx=Math.max(.006,interpolate(profile,y,1)),cz=Math.max(.006,interpolate(profile,y,2)),base=interpolate(profile,y,3);
 const edge=Math.sqrt(Math.max(0,1-(x/cx)**2));
 const a=Math.abs(x);
 const cheeks=.032*gauss(a-.160,.103)*gauss(y-1.295,.080);
 const socket=.009*gauss(a-.108,.078)*gauss(y-1.403,.057);
 const chin=.020*gauss(x,.105)*gauss(y-1.226,.049);
 const bridge=.019*gauss(x,.043)*gauss(y-1.377,.061)+.026*gauss(x,.048)*gauss(y-1.339,.034);
 return base+cz*Math.pow(edge,.79)+(cheeks-socket+bridge+chin)*edge;
}
function revolve(g,rows,ny,ns,color,profileFn=null){
 const p=[],ix=[],n=ny,m=ns,a0=rows[0][0],a1=rows.at(-1)[0];
 for(let i=0;i<=n;i++){
  const y=mix(a0,a1,i/n),rx=Math.max(.002,interpolate(rows,y,1)),rz=Math.max(.002,interpolate(rows,y,2)),cz=interpolate(rows,y,3);
  for(let j=0;j<m;j++){
   const t=TAU*j/m,x=rx*Math.cos(t),s=Math.sin(t);
   p.push(x,y,profileFn&&s>=0?profileFn(x,y):cz+rz*s);
  }
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,c=a+m,d=b+m;ix.push(a,c,b,b,c,d);}
 for(let j=1;j<m-1;j++)ix.push(0,j,j+1,n*m,n*m+j+1,n*m+j);
 part(g,geo(p,ix),color);
}
function face(g){
 revolve(g,profile,40,52,(p,q)=>{
  const bl=gauss(Math.abs(p.x)-.173,.075)*gauss(p.y-1.293,.051)*sm(p.z,.154,.271);
  const jaw=gauss(p.y-1.146,.047)*(1-sm(p.z,.088,.27))*.26;
  const f=shade(blend(skin,cheek,.43*bl),1+.042*gauss(p.y-1.47,.11)-jaw);
  return f;
 },front);
 // Neck is tapered, not a floating ball. Lower portion sits inside the reference collar.
 revolve(g,[[1.014,.065,.065,.035],[1.045,.084,.078,.027],[1.104,.084,.079,.040],[1.165,.083,.080,.060],[1.209,.075,.076,.070]],8,22,(p)=>blend(skinDark,skin,sm(p.y,1.034,1.202)*.69));
 for(const s of [-1,1]){
  ball(g,[s*.270,1.370,.090],[.052,.078,.043],p=>{
    const inner=gauss(p.x-s*.297,.019)*gauss(p.y-1.378,.046)*sm(p.z,.095,.122);
    return blend(skin,skinDark,.71*inner+.09*(1-sm(p.y,1.30,1.42)));
  },-s*.19,rigid,16,10);
 }
 const smile=[];
 for(let i=0;i<=18;i++){const t=i/18,x=(t-.5)*.128,y=1.256+.017*(2*t-1)**2+.013*x;smile.push([x,y,front(x,y)+.0018]);}
 tube(g,smile,.0028,C('#985947'),{rows:24,sides:7,taper:.91});

}
function tube(g,rows,radius,color,{sides=10,rows:steps=19,flat=1,taper=.78,groove=0,phase=0,wt=rigid}={}){
 const path=new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'centripetal');
 steps=Math.max(5,Math.round(steps*.78));sides=Math.max(6,Math.round(sides*.84));
 const ps=[],ix=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=path.getPointAt(t),D=path.getTangentAt(t).normalize(),A=V(0,0,1).cross(D).normalize(),B=D.clone().cross(A).normalize();
  const lim=Math.max(.045,1-taper*(1-Math.sin(Math.PI*(.16+.84*t))**.65));
  for(let j=0;j<sides;j++){
   const a=j/sides*TAU,sc=(1+groove*Math.cos(a*6+t*9+phase))*radius*lim;
   ps.push(...p.clone().addScaledVector(A,Math.sin(a)*sc).addScaledVector(B,Math.cos(a)*sc*flat).toArray());
  }
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
  const a=i*sides+j,b=i*sides+(j+1)%sides,c=a+sides,d=b+sides;ix.push(a,c,b,b,c,d);
 }
 for(let j=1;j<sides-1;j++)ix.push(0,1+j,j,steps*sides,steps*sides+j,steps*sides+1+j);
 part(g,geo(ps,ix),color,wt);
}
function ellipsePatch(g,fn,color,ns=28,nr=3){
 const p=[...fn(0,0)],ix=[];
 for(let i=1;i<=nr;i++)for(let j=0;j<ns;j++)p.push(...fn(TAU*j/ns,i/nr));
 for(let j=0;j<ns;j++)ix.push(0,1+j,1+(j+1)%ns);
 for(let i=1;i<nr;i++)for(let j=0;j<ns;j++){
  const a=1+(i-1)*ns+j,b=1+(i-1)*ns+(j+1)%ns,c=a+ns,d=b+ns;
  ix.push(a,c,b,b,c,d);
 }
 part(g,geo(p,ix),color);
}
function eyes(g){
 for(const s of [-1,1]){
  const ex=s*.120,ey=1.400,ew=.060,eh=.059;
  const lens=(x,y)=>front(x,y)+.0036+.0060*Math.max(0,1-((x-ex)/ew)**2-((y-ey)/eh)**2);
  const point=(a,r)=>{
   const x=ex+r*ew*Math.cos(a),y=ey+r*eh*Math.sin(a)*(1-.25*Math.abs(Math.cos(a)))+.007*s*(x-ex)/ew;
   return [x,y,lens(x,y)];
  };
  ellipsePatch(g,point,p=>blend(C('#d0a48a'),creaml,.84+.16*sm(p.y,1.36,1.44)),30,6);
  const line=[];
  for(let i=0;i<=20;i++){const [x,y,z]=point(i/20*PI,1.02);line.push([x,y,z+.0017]);}
  tube(g,line,.0045,C('#543323'),{rows:29,sides:7,taper:.81});
  const irisX=ex-s*.005,irisY=ey-.001,ix=.039,iy=.050;
  const irisPt=(a,r)=>{const x=irisX+r*ix*Math.cos(a),y=irisY+r*iy*Math.sin(a);return [x,y,lens(x,y)+.0027]};
  ellipsePatch(g,irisPt,p=>{
   const x=(p.x-irisX)/ix,y=(p.y-irisY)/iy,r=Math.hypot(x,y),a=Math.atan2(x,y);
   return blend(shade(blend(C('#553022'),C('#b3753d'),.38+.52*(1-sm(y,-.6,.78))),.96+.04*Math.cos(19*a+2*r)),C('#3b251e'),sm(r,.76,1)*.78);
  },34,7);
  const decal=(cx,cy,rx,ry,d,c)=>ellipsePatch(g,(a,r)=>{const x=cx+rx*r*Math.cos(a),y=cy+ry*r*Math.sin(a);return [x,y,lens(x,y)+d]},c,22,4);
  decal(irisX,irisY+.007,.021,.031,.0048,C('#302221'));
  decal(irisX-.012,irisY+.023,.0104,.0127,.0064,C('#fff7e9'));
  decal(irisX+.014,irisY-.015,.0044,.0049,.0064,C('#ffe1bf'));
  const lash=point(s<0?PI*.89:PI*.11,1);
  tube(g,[lash,[lash[0]+s*.009,lash[1]+.002,lash[2]-.002],[lash[0]+s*.017,lash[1]+.012,lash[2]-.009]],.0032,C('#52311f'),{rows:10,sides:6,taper:.98});
  const brow=[];for(let i=0;i<=12;i++){const t=i/12,x=ex+s*mix(-.045,.051,t),y=1.487+.016*Math.sin(PI*t)-.009*t;brow.push([x,y,front(x,y)+.0028]);}
  tube(g,brow,.0067,C('#9a6539'),{rows:22,sides:7,taper:.9,flat:.51});
 }
}
function groom(g,hat=false){
 const p=[],ix=[],n=20,m=72;
 // Continuous scalp, sculpted side fringe and nape. Cross sections follow
 // the exact skull surface plus a controlled solid hair thickness.
 const rim=[1.258,1.323,1.459,1.514,1.501,1.539,1.493,1.548,1.473,1.430,1.303,1.26,1.255,1.257,1.263,1.262];
 const color=(p)=>{const a=Math.atan2(p.z-.057,p.x),f=Math.max(0,Math.sin(a)),sweep=a*12+(p.y-1.31)*(21-9*f);const gold=.44+.23*sm(p.y,1.27,1.66)+.16*Math.cos(sweep)+.056*Math.cos(sweep*2.04);return blend(hairDark,hairLight,Math.max(.09,gold));};
 for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
  const u=i/n,a=TAU*j/m,f=Math.sin(a),k=j/m*16,b=Math.floor(k),t=k-b;
  const y=mix(hat?1.705:1.725,interpolate([[-1,rim[(b+15)%16]],[0,rim[b]],[1,rim[(b+1)%16]],[2,rim[(b+2)%16]]],t,1),u);
  const yy=Math.min(1.707,y),rx=Math.max(.007,interpolate(profile,yy,1)),rz=Math.max(.014,interpolate(profile,yy,2)),cz=interpolate(profile,yy,3);
  const ridges=.004*Math.cos(a*17+(1-u)*15)+.004*Math.cos(a*7+u*3);
  const rise=.018+.012*sm(u,.06,.55)+ridges+(f>0?.011*sm(u,.4,.87)*(1-Math.cos(a*21+u*6)**4)*f:0);
  const x=(rx+rise)*Math.cos(a),xs=rx*Math.cos(a);
  const z=(f>=0?front(xs,yy):cz+rz*f)+f*(rise+.008);
  p.push(x,y,z);
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,c=a+m,d=b+m;ix.push(a,b,c,b,d,c);}
 part(g,geo(p,ix),color);
}
function cap(g){
 const rows=[[1.536,.321,.296,.051],[1.555,.322,.297,.051],[1.596,.305,.275,.048],[1.652,.275,.245,.048],[1.711,.226,.202,.048],[1.751,.156,.145,.048],[1.775,.066,.078,.047],[1.784,.006,.007,.047]];
 const p=[],ii=[],N=14,M=68;
 for(let i=0;i<=N;i++)for(let j=0;j<M;j++){
  const a=TAU*j/M,t=i/N,base=1.536+.061*gauss(a-PI/2,.29)*Math.max(0,Math.sin(a))-.012*Math.max(0,-Math.sin(a)),y=mix(base,1.784,t),seam=(.0028*sm(t,.01,.18))*Math.cos(6*a);
  p.push((interpolate(rows,y,1)+seam)*Math.cos(a),y,.051+(interpolate(rows,y,2)+seam)*Math.sin(a));
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;ii.push(a,c,b,b,c,d);}
 part(g,geo(p,ii),(p)=>{const a=Math.atan2(p.z-.051,p.x),seam=Math.abs(Math.sin(3*a)),stitch=(.32+.68*Math.cos((p.y-1.527)*390)**2);return blend(oliveShadow,olive,.51+.33*sm(p.y,1.535,1.77)+.135*gauss(seam,.11)*stitch+.11*gauss(p.y-1.542,.012));});
 // Curved brim faces behind; front gets only the snap closure.
 const v=[],tri=[],N2=32;
 for(let layer=0;layer<2;layer++)for(let i=0;i<=4;i++)for(let j=0;j<=N2;j++){
  const u=i/4,a=mix(-PI*.882,-PI*.118,j/N2),rx=mix(.265,.337,u),rz=mix(.234,.408,u);
  v.push(rx*Math.cos(a),1.550-.024*u-.014*Math.cos(a)**2-.019*u*u-.010*layer,.044+rz*Math.sin(a));
 }
 const row=N2+1,B=5*row;
 for(let i=0;i<4;i++)for(let j=0;j<N2;j++){const a=i*row+j,b=a+1,c=a+row,d=c+1;tri.push(a,b,c,b,d,c,a+B,c+B,b+B,b+B,c+B,d+B);}
 const wall=(a,b)=>tri.push(a,b,a+B,b,b+B,a+B);
 for(let j=0;j<N2;j++){wall(j+1,j);wall(4*row+j,4*row+j+1);}
 for(let i=0;i<4;i++){wall(i*row,(i+1)*row);wall((i+1)*row+N2,i*row+N2);}
 part(g,geo(v,tri),olive);
 tube(g,[[-.112,1.550,.314],[-.048,1.552,.345],[.046,1.553,.345],[.112,1.551,.314]],.014,oliveEdge,{rows:14,sides:10,flat:.36,taper:.12});
 for(let i=0;i<4;i++)ball(g,[-.057+i*.036,1.555,.349],[.006,.005,.005],brass,0,rigid,8,5);
 ball(g,[0,1.784,.047],[.029,.012,.026],oliveEdge,0,rigid,12,7);
}
for(const h of ['bare','cap','hat']){
 const o={fixed:geom(),hair:geom()};
 face(o.fixed);eyes(o.fixed);groom(o.hair,h!=='bare');generateBraids(o.hair,o.fixed,.69);
 if(h==='cap')cap(o.fixed);
 fs.writeFileSync('farmer-ton/wardrobe-assets/head-female-'+h+'.bin',encode(o));
}
