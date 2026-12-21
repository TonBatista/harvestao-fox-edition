import * as T from './three.module.js';
import {cushion} from './tailored-cloth.js';

// A single indexed mesh per item. Timber colour is baked into the vertices,
// so turned rails, bindings, hardware and china don't add individual draws.
const walnut='#835034',shade='#55342a',oak='#b57b47',light='#dba361',gold='#eab765',ivory='#ffedc1',blue='#407879',leaf='#648673';
let surface;
function atelier(parent,name){
 const pos=[],uv=[],rgb=[],idx=[],c=new T.Color();
 function strip(rows,n,color,wrap=true){
  const start=pos.length/3;
  for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
   const [x,y,z,lightness=1]=rows[j](i,i/n);
   pos.push(x,y,z);uv.push(x+.2*y,z+.3*y);
   c.set(color).multiplyScalar(lightness);rgb.push(c.r,c.g,c.b);
   if(j&&(i||wrap)){
    const b=start+j*n+i,a=i?b-1:b+n-1;
    idx.push(a-n,a,b,b,b-n,a-n);
   }
  }
 }
 function post(x,z,profile,col,n=12){
  strip(profile.map(([y,r,l])=>(i,t)=>[x+r*Math.cos(t*6.283185),y,z+r*Math.sin(t*6.283185),l]),n,col);
 }
 function panel(x,y,z,w,h,d,col,r=.032,b=.014){
  r=Math.min(w*.45,d*.45,r);b=Math.min(b,r*.8,h*.43);
  if(Math.min(w,h,d)<.035){
   const row=(Y,L)=>i=>[x+(i===0||i===3?1:-1)*w/2,Y,z+(i<2?1:-1)*d/2,L];
   strip([()=>[x,y-h/2,z,.7],row(y-h/2,.76),row(y+h/2,1.07),()=>[x,y+h/2,z,1]],4,col);return
  }
  const loop=(a,v,l)=>i=>{
   const ang=Math.floor(i/3)*Math.PI/2,t=ang+(i%3)*Math.PI/4;
   return [x+Math.sign(Math.cos(ang+.7))*(w/2-r)+(r-a)*Math.cos(t),y+v,z+Math.sign(Math.sin(ang+.7))*(d/2-r)+(r-a)*Math.sin(t),l]
  };
  strip([()=>[x,y-h/2,z,.62],loop(b,-h/2,.68),loop(0,b-h/2,.82),loop(0,h/2-b,1),loop(b,h/2,1.14),()=>[x,y+h/2,z,1]],12,col)
 }
 function peg(x,y,z,r=.029,col=gold){
  strip([[0,r,.68],[r*.54,r,.94],[r*.83,r*.72,1.22],[r*.86,0,1.2]].map(([d,a,l])=>(i,t)=>[x+Math.sin(t*6.283)*a,y+Math.cos(t*6.283)*a,z+d,l]),8,col);
 }
 function stem(a,b,r,col,n=8){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(),u=new T.Vector3(0,0,1);
  if(Math.abs(axis.z)>.85)u.set(1,0,0);
  u.cross(axis).normalize();const v=u.clone().cross(axis);
  strip([a,b].map(p=>(i,t)=>{
   const point=new T.Vector3(...p).addScaledVector(u,r*Math.cos(t*6.283)).addScaledVector(v,r*Math.sin(t*6.283));return point.toArray()
  }),n,col)
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,array,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,size));
  g.setIndex(idx);g.computeVertexNormals();
  if(!surface){surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,side:T.DoubleSide});surface.userData.seasonSurface='exclude'}
  const item=new T.Mesh(g,surface);item.name=name;item.castShadow=item.receiveShadow=true;parent.add(item);return item;
 }
 return {panel,post,stem,peg,strip,finish}
}
function foot(a,x,z,h,r){
 a.post(x,z,[[0,0],[0,r*.83,.7],[.04,r],[.074,.93*r],[h*.30,.61*r],[h*.56,r*.76],[h*.64,r*1.08],[h*.71,r*.86],[h*.74,r*.66],[h*.82,r],[h,r]],walnut,10);
 a.post(x,z,[[h*.7,.9*r],[h*.74,.94*r],[h*.76,r*.77]],light,10);
}
function cap(a,x,y,z,r){
 a.post(x,z,[[y-.01,r*.8],[y+.02,r*.73],[y+r*.9,r*1.08],[y+1.58*r,r*.78],[y+r*1.85,0]],oak)
}
export function diningTable(g,w,d,h){
 const a=atelier(g,'Mesa · tábuas e torno'),u=w/2-Math.min(.185,w*.18),v=d/2-Math.min(.18,d*.18),n=Math.max(3,Math.round(d/.265));
 for(const s of [-1,1]){
  for(const t of [-1,1])foot(a,s*u,t*v,h-.118,Math.min(w/10,.078));
  a.panel(0,h-.184,v*s,u*2,.158,.065,walnut);
  a.panel(s*u,h-.184,0,.065,.158,v*2,walnut);
  a.panel(0,h-.24,v*s,u*2,.024,.076,light);
  a.peg(s*(u-.11),h-.19,v+.035,.024)
 }
 a.panel(0,h-.108,0,w-.038,.058,d-.038,shade,.067);
 a.panel(0,h-.078,0,w,.051,d,light,.074);
 a.panel(0,h-.058,0,w-.014,.026,d-.014,walnut,.06);
 for(let i=0;i<n;i++){
  const z=d*((i+.5)/n-.5);
  a.panel(0,h-.027,z,w-.008,.054,d/n-.003,['#cd9155','#d39960','#c78b54','#d0985f'][i%4],.036,.008);
  for(let j=0;j<7;j++){
   const x=Math.sin(i*78+j*6.7)*w*.298,z0=z+Math.sin(j*21.5+i*5.4)*d/n*.36;
   a.strip([0,1].map(t=>(m,q)=>[x+(q-.45)*w*.343,h+.001,z0+.011*Math.sin(q*7+j)+t*.007*Math.sin(q*3.49)]),10,j%3?'#bb824d':'#e3b676',false)
  }
  for(const s of [-1,1])a.post(s*u,z,[[h,.016],[h+.002,.016],[h+.002,0]],walnut,7)
 }
 a.finish()
}
export function diningChair(g,big=false){
 const a=atelier(g,'Cadeira · encosto de leque'),q=big?1.29:1;
 for(const s of [-1,1]){
  for(const t of [-1,1])foot(a,.212*s,.211*t,.437,.046);
  a.stem([s*.21,.206,-.206],[s*.21,.206,.208],.02,oak);
  a.post(.213*s,-.222,[[.42,.043],[.57,.042],[.609,.055],[.657,.04],[.89,.035],[.96,.047],[1.036,.042]],walnut,10);
  cap(a,s*.213,1.036,-.222,.041);
  a.peg(s*.215,.96,-.17,.023);
 }
 for(let i=-1;i<=1;i++)a.stem([i*.076,.494,-.217],[i*.102,.985,-.225],.021,oak);
 a.stem([-.21,.175,.209],[.21,.175,.209],.022,oak);
 a.panel(0,.445,0,.57,.089,.55,oak,.079);
 a.panel(0,.414,0,.54,.04,.53,walnut,.06);
 a.panel(0,.704,-.226,.44,.041,.067,walnut);
 a.strip([[0,-1],[1,-1],[1,1],[0,1],[0,-1]].map(([v,t])=>(i,p)=>[(p-.5)*.54,.89+v*.105+Math.sin(p*Math.PI)*(.066*v+.017),-.227+t*.047+.018*Math.cos(p*6.283),.83+.28*v]),15,oak,false);
 a.peg(0,.982,-.164,.043,light);a.peg(0,.982,-.129,.02,walnut);
 a.finish().scale.setScalar(q);
 cushion(g,[0,.52*q,.032*q],[.511*q,.435*q,.087*q],[-Math.PI/2,0,0],'stripe')
}
export function bookshelf(g,w,books,small=false){
 const a=atelier(g,'Estante · livros encadernados'),top=2.10;
 a.panel(0,1.06,-.225,w,2,.089,shade);
 for(const s of [-1,1]){
  a.panel(s*w/2,1.06,0,.11,2.12,.54,walnut);a.panel(s*w/2,1.06,.252,.08,2,.059,oak);
  a.panel(s*w/2,1.06,.279,.024,1.87,.021,light);
  a.panel(s*(w/2-.04),.082,0,.194,.154,.59,walnut);
 }
 for(const y of [.12,.75,1.38,top]){
  a.panel(0,y,0,w+.15,.094,.624,oak);
  a.panel(0,y+.019,.307,w+.14,.029,.038,light);
  a.panel(0,y-.056,0,w+.093,.043,.57,walnut)
 }
 a.panel(0,2.164,0,w+.176,.042,.66,walnut);
 const inks=['#517677','#b66142','#8d5260','#d2a054','#759267','#505975','#945d3e'];
 if(books)for(let r=0;r<3;r++){
  let x=-w/2+.072,y=.168+r*.63;
  for(let i=0;x<w/2-.175;i++){
   const seed=i+11*r,ink=inks[(seed*3+Math.floor(i/3)+r*3)%7],b=.097+.057*(1+Math.sin(seed*15.27))*.5,h=.34+.145*(.5+Math.cos(seed*7.32)*.5),z=.17+.036*Math.sin(6.95*seed);
   if(i===3&&r!==1&&w/2-x>.63){
    for(let j=0;j<3;j++){
     const l=.41-.018*j,X=x+l/2+.008*j,Y=y+.109*j;
     a.panel(X,Y+.055,.024,l-.035,.085,.315,ivory,.01);
     for(const m of [.012,.097])a.panel(X,Y+m,.024,l,.021,.34,inks[seed%7],.009)
    }x+=.45;continue;
   }
   const X=x+b/2;
   const body=(Y,L)=>i=>[X+[-.5,-.41,.41,.5,.5,-.5][i]*b,Y,z+[.004,.032,.032,.004,-.30,-.30][i],L];
   a.strip([body(y,.72),body(y+h,1.08)],6,ink);
   a.panel(X,y+h-.01,z-.137,b-.012,.019,.28,'#e4c994',.006);
   for(const m of [.061,h-.062])a.panel(X,y+m,z+.035,b*.86,.014,.012,light,.005);
   if(i%3!==1)a.panel(X,y+h*.62,z+.034,.04,.048,.01,gold);
   x+=b+.005
  }
 }
 const obj=a.finish();if(small)obj.scale.set(1,.935,.79)
}
export function trunk(g){
 const a=atelier(g,'Baú · tampa arqueada');
 a.panel(0,.368,0,1.59,.63,.83,shade,.061);
 for(let i=0;i<4;i++)a.panel(0,.17+i*.143,0,1.612,.138,.858,i%2?oak:'#a76a3d');
 for(const y of [.094,.683])a.panel(0,y,0,1.662,.099,.905,walnut,.041);
 const lid=(offset,width,r,start,end,col)=>a.strip([offset-width/2,offset+width/2].map(x=>(i,p)=>{
  const t=start+(end-start)*p;return [x,.731+Math.sin(t)*r*.65,Math.cos(t)*r,1-.21*Math.cos(t)]
 }),17,col,false);
 const iron='#53433d';
 lid(0,1.662,.456,0,Math.PI,walnut);
 for(let i=0;i<8;i++)lid(0,1.668,.464,i*Math.PI/8+.009,(i+1)*Math.PI/8-.009,i%2?oak:'#a87542');
 for(const s of [-1,1]){
  const x=s*.834;
  a.strip([()=>[x,.728,0],(i,p)=>[x,.73+.298*Math.sin(p*3.14159),.461*Math.cos(p*3.14159)]],19,walnut,false);
  lid(s*.562,.097,.48,0,Math.PI,iron);
  for(const t of [-1,1]){
   a.panel(s*.562,.41,t*.45,.092,.67,.043,iron);
   for(const y of [.158,.41,.648])a.peg(s*.562,y,.47,.023);
   a.stem([s*.802,.43,t*.113],[s*.865,.394,t*.113],.023,iron)
  }a.stem([s*.865,.394,-.113],[s*.865,.394,.113],.026,gold)
 }
 a.panel(0,.67,.46,.2,.245,.066,gold);a.peg(0,.678,.498,.038,shade);
 a.panel(0,.633,.503,.031,.07,.015,shade);a.finish()
}

export function crockery(g,x,y,z,vase=false,color=ivory){
 const a=atelier(g,vase?'Cerâmica · flores':'Louça · café');
 if(vase){
  a.post(x,z,[[y,.078],[y+.036,.104],[y+.087,.14],[y+.18,.151],[y+.234,.136],[y+.29,.083],[y+.34,.07],[y+.35,.087],[y+.37,.09],[y+.37,.061],[y+.315,.061,.45]],color,18);
  for(const [h,r] of [[.076,.139],[.195,.153],[.35,.09]])a.post(x,z,[[y+h,r],[y+h+.011,r]],ivory,18);
  for(let j=0;j<9;j++){
   const t=j*Math.PI*2/9;
   a.strip([()=>[x+.153*Math.cos(t),y+.14,z+.153*Math.sin(t)],(i,p)=>[x+.153*Math.cos(t+.153*Math.cos(p*6.283)),y+.14+.038*Math.sin(p*6.283),z+.153*Math.sin(t+.153*Math.cos(p*6.283))]],8,ivory)
  }
 }else{
  a.post(x,z,[[y,.093],[y+.028,.159],[y+.032,.16],[y+.018,.09],[y+.018,0]],color,16);
  a.post(x,z,[[y+.017,.057],[y+.032,.067],[y+.068,.088],[y+.171,.094],[y+.176,.092],[y+.176,.079],[y+.147,.079,.6]],color,16);
  a.post(x,z,[[y+.15,.08],[y+.15,0]],'#703719');
  a.post(x,z,[[y+.132,.094],[y+.144,.095]],blue,16);
  a.strip(Array.from({length:10},(_,j)=>(i,p)=>{
   const t=j*.41-.3,r=.049+.013*Math.cos(p*6.283);return [x+.091+r*Math.sin(t),y+.097+r*Math.cos(t),z+.013*Math.sin(p*6.283)]
  }),6,color)
 }
 return a.finish()
}
function doors(a,x,y,z,w,h,col){
 a.panel(x,y,z,w,h,.073,col,.023);
 a.panel(x,y,z+.037,w-.114,h-.11,.027,'#4e624d',.012);
 a.panel(x,y,z+.045,w-.14,h-.14,.03,col,.013);
 a.panel(x,y+h*.31,z+.058,w-.16,.022,.024,'#c4c392',.01)
}
export function dresser(g,x,z){
 const a=atelier(g,'Louceiro pintado');
 for(const s of [-1,1])for(const t of [-1,1])foot(a,s*1.23,t*.4,.3,.095);
 a.panel(0,.711,0,2.78,.984,1.01,shade);a.panel(0,.21,0,2.87,.125,1.08,leaf);
 a.panel(0,1.18,0,2.92,.07,1.1,walnut);a.panel(0,1.244,0,3,.112,1.15,oak,.066);
 for(const s of [-1,1]){
  doors(a,s*.909,.707,.525,.885,.85,leaf);a.peg(s*.587,.834,.586,.046)
 }
 for(let j=0;j<3;j++){
  a.panel(0,.419+j*.284,.533,.882,.268,.067,leaf);
  a.panel(0,.419+j*.284,.566,.802,.173,.028,'#81a087');a.peg(0,.419+j*.284,.584,.044)
 }
 a.finish().position.set(x,0,z)
}
export function kitchen(g){
 const a=atelier(g,'Cozinha · linho e cobre');
 for(const x of [1.55,2.85])for(const s of [-1,1]){
  doors(a,x+s*.3,.54,-3.246,.579,.771,'#8a9e75');a.peg(x+s*.13,.703,-3.173,.037)
 }
 for(const x of [1.55,2.85,4.2])a.panel(x,.125,-3.28,1.24,.072,.08,walnut);
 a.post(1.41,-3.77,[[1.09,.209],[1.13,.237],[1.135,0]],oak,22);
 for(let j=0;j<3;j++){
  const x=4.72+j*.22;
  a.post(x,-4.34,[[1.576,.071],[1.61,.088],[1.815,.087],[1.85,.074]],['#e3b574',leaf,'#b66946'][j]);
  a.post(x,-4.34,[[1.85,.093],[1.888,.093],[1.891,0]],walnut);
  a.peg(x,1.725,-4.261,.035,ivory)
 }
 a.post(4.47,-4.05,[[1.132,.117],[1.16,.181],[1.23,.2],[1.394,.19],[1.42,.196],[1.447,.15]],'#ad5734',20);
 a.post(4.47,-4.05,[[1.42,.202],[1.44,.21],[1.48,.163],[1.49,.09],[1.49,0]],'#f1b168',20);
 a.post(4.47,-4.05,[[1.485,.038],[1.54,.054],[1.556,0]],shade);
 for(const s of [-1,1])a.stem([4.47+s*.18,1.36,-4.05],[4.47+s*.285,1.376,-4.05],.024,shade);
 a.stem([2.97,1.50,-4.05],[2.97,1.41,-4.05],.033,'#b4b6a3');
 a.finish();
 crockery(g,1.87,1.094,-3.663)
}
export function bedframe(g,w,d,high,cloth){
 const a=atelier(g,'Cama · cabeceira torneada'),z=-d/2;
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*(w/2-.074),Z=z*t,h=t===1?high:.755;
  a.post(x,Z,[[.03,.082],[.1,.088],[.235,.056],[.44,.085],[h-.088,.064],[h-.067,.093],[h,.081]],walnut);
  cap(a,x,h,Z,.079)
 }
 a.panel(0,high-.07,z,w-.12,.128,.205,oak);
 a.panel(0,high-.3,z+.086,w-.382,.303,.055,walnut);
 a.panel(0,high-.3,z+.102,w-.449,.228,.059,oak);
 a.peg(0,high-.3,z+.14,.067,gold);
 for(const s of [-1,1])a.panel(0,.465,s*d/2,w-.16,.05,.184,light);
 if(cloth){
  a.panel(0,.645,0,w-.22,.237,d-.125,'#ffebce',.14,.087);
  a.panel(0,.807,.45,w-.19,.174,d*.615,cloth,.123,.062);
  a.panel(0,.897,.566-d*.31,w-.187,.084,.253,ivory,.082,.036);
  for(const t of [0,.078])a.panel(0,.898,d*.379+t,w-.26,.016,.044,ivory);
  cushion(g,[0,.88,-d*.31],[(w-.24)*.81,.65,.26],[-1.44,0,0],'embroidered');
  a.panel(0,.875,z,w-.03,.874,.139,walnut);
 }
 a.finish()
}
export function bench(p,w){
 const a=atelier(p,'Banco · travessas de madeira');
 for(const s of [-1,1]){
  const x=s*(w/2-.084);
  for(const t of [-1,1])foot(a,x,t*.248,.52,.071);
  a.panel(x,.78,-.3,.14,.635,.148,walnut);cap(a,x,1.091,-.3,.072);
  a.post(x,.284,[[.55,.06],[.66,.043],[.703,.073],[.758,.057]],walnut);
  a.panel(x,.776,.003,.161,.091,.804,oak,.063)
 }
 for(let i=0;i<3;i++)a.panel(0,.51,-.213+i*.23,w,.107,.223,oak);
 a.panel(0,.814,-.29,w-.177,.389,.099,walnut);
 const n=Math.round(w/.67);
 for(let j=0;j<n;j++)a.panel((j+.5-n/2)*(w-.32)/n,.824,-.287,(w-.32)/n-.024,.307,.13,oak);
 a.panel(0,1.038,-.29,w-.05,.08,.155,light);a.panel(0,.389,.246,w-.27,.148,.073,walnut);a.finish()
}
const mats=new Map();
export function carpet(k,x,z,w,d,tint,y=.066){
 if(!mats.has(tint)){
  const c=typeof document!=='undefined'?document.createElement('canvas'):null;
  let map=null;
  if(c){
   c.width=c.height=384;const b=c.getContext('2d');
   if(b?.lineTo&&b?.fill&&b?.strokeRect){
    b.fillStyle='#'+new T.Color(tint).getHexString();b.fillRect(0,0,384,384);
    function diamond(x,y,r,t,col){
     b.fillStyle=col;b.beginPath();b.moveTo(x-r,y);b.lineTo(x,y-t);b.lineTo(x+r,y);b.lineTo(x,y+t);b.closePath();b.fill()
    }
    const ecru='#f4e3bc',ink='rgba(85,50,34,.55)',brick='#af674b';
    for(const [i,l,color] of [[5,8,ink],[12,5,ecru],[32,3,ecru],[37,2,ink],[50,1,ecru]]){
     b.strokeStyle=color;b.lineWidth=l;b.strokeRect(i,i,384-2*i,384-2*i)
    }
    for(let j=0;j<15;j++)for(const t of [24,360]){
     diamond(24+j*24,t,9,6,ecru);diamond(t,24+j*24,6,9,ecru);
     diamond(24+j*24,t,4,3,brick);diamond(t,24+j*24,3,4,brick)
    }
    for(let j=-3;j<=3;j++)for(let h=-3;h<=3;h++){
     const X=192+j*38,Y=192+h*38;
     if(Math.abs(j)+Math.abs(h)<3)continue;
     diamond(X,Y,9,10,'rgba(255,245,207,.44)');diamond(X,Y,4,4,ink)
    }
    for(const [r,col] of [[89,ink],[85,ecru],[79,brick],[68,ecru],[59,ink],[38,ecru],[28,brick],[12,ecru]])diamond(192,192,r,r,col);
    for(let j=0;j<384;j+=3){b.fillStyle='rgba(255,237,203,.16)';b.fillRect(0,j,384,1);b.fillStyle='rgba(66,48,34,.16)';b.fillRect(j,0,1,384)}
    map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   }
  }
  mats.set(tint,new T.MeshStandardMaterial({map,color:map?'#ffffff':tint,roughness:1}))
 }
 const plane=new T.Mesh(new T.PlaneGeometry(w,d),mats.get(tint));plane.rotation.x=-Math.PI/2;plane.position.set(x,y,z);plane.receiveShadow=true;k.fixed.add(plane);
 const a=atelier(k.fixed,'Tapete · franjas'),n=Math.round(w/.072);
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const X=x+w*((i+.5)/n-.5);
  a.stem([X,y-.006,z+s*d/2],[X+.011*Math.sin(i),y-.009,z+s*(d/2+.063+.013*Math.cos(i))],.013,ivory,4)
 }
 a.finish()
}
export function wardrobeArt(g){
 const a=atelier(g,'Roupeiro · molduras e aplique');
 a.panel(0,1.15,0,1.38,2.03,.696,walnut,.058);
 for(const s of [-1,1]){
  for(const t of [-1,1])foot(a,.582*s,.288*t,.258,.084);
  a.panel(s*.649,1.18,.34,.09,1.924,.096,oak);
  a.panel(s*.649,1.18,.391,.034,1.81,.024,light);
  const x=s*.296;
  a.panel(x,1.18,.352,.571,1.89,.077,oak);
  for(const [h,y] of [[.501,.583],[1.03,1.48]]){
   a.panel(x,y,.39,.482,h,.032,walnut);
   a.panel(x,y,.406,.416,h-.066,.035,'#cd8b50')
  }
  a.peg(.115*s,1.04,.431,.058,gold);
  a.panel(s*.694,1.15,0,.025,1.77,.545,shade);
  a.panel(s*.709,1.15,0,.034,1.694,.485,oak)
 }
 for(const y of [.181,2.168]){
  a.panel(0,y,0,1.461,.109,.754,walnut);
  a.panel(0,y+.056,0,1.484,.046,.774,light)
 }
 a.panel(0,2.282,0,1.528,.09,.807,oak,.071);
 a.finish()
}
export function nightstand(g){
 const a=atelier(g,'Mesa de cabeceira');
 for(const s of [-1,1])for(const t of [-1,1])foot(a,s*.278,t*.225,.428,.061);
 a.panel(0,.196,0,.624,.054,.54,oak);
 a.panel(0,.62,0,.665,.485,.598,walnut);
 for(const y of [.515,.734]){
  a.panel(0,y,.298,.626,.191,.067,oak);a.panel(0,y,.331,.512,.121,.031,'#c99056');a.peg(0,y,.354,.037);
 }
 a.panel(0,.899,0,.72,.092,.68,oak,.073);
 a.post(0,0,[[.941,.144],[.964,.127],[.982,.075],[1.031,.039],[1.106,.074],[1.163,.03],[1.265,.031]],walnut);
 for(const [y,r] of [[1.214,.258],[1.454,.174]])a.post(0,0,[[y,r],[y+.019,r],[y+.021,r-.019]],light,20);
 a.post(0,0,[[1.465,.042],[1.52,.033],[1.53,0]],gold);a.finish()
}
