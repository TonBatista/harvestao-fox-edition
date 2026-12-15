// Lightweight sculpted parts in the avatar's bind space. Shared geometry; independent dye.
export function residentParts(T){
 const sources=new Map(),sphere=new T.SphereGeometry(1,16,10);
 const rot=new T.Euler(),M=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();
 const pieces=(id,builder)=>{
  const strips=[];let colors=[];
  const add=(geo,tone)=>{const g=geo.index?geo.toNonIndexed():geo;strips.push(g);colors.push(tone);if(g!==geo&&geo!==sphere)geo.dispose();};
  const oval=(x,y,z,a,b,c,rx=0,ry=0,rz=0,tone=1)=>{
   M.compose(v.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),s.set(a,b,c));add(sphere.clone().applyMatrix4(M),tone);
  };
  const tube=(path,r,tone=1)=>{add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),Math.max(path.length*3,8),r,6,false),tone)};
  const cap=(bottom,rx=.34,rz=.34,cy=1.48,ry=.29,cz=.05,tone=1)=>{
   const vertices=[],indices=[],n=32,m=12;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const a=i/n*2*Math.PI,f=j/m,h=.005+f*(bottom(a)-.005),detail=1+.021*Math.cos(a*8)*(Math.sin(h)**2);
    vertices.push(Math.sin(a)*Math.sin(h)*rx*detail,cy+Math.cos(h)*ry,cz+Math.cos(a)*Math.sin(h)*rz*detail);
   }
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;indices.push(a,b,a+1,b,b+1,a+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();add(g,tone);
  };
  builder({oval,tube,cap});
  const pos=[],normal=[],tones=[];
  strips.forEach((g,i)=>{const p=g.getAttribute('position').array,n=g.getAttribute('normal').array;
   for(let a=0;a<p.length;a++){pos.push(p[a]);normal.push(n[a]);tones.push(colors[i]);}g.dispose();
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));g.computeBoundingSphere();sources.set(id,g);
 };
 function get(id){
  if(sources.has(id))return sources.get(id);
  const [kind,key]=id.split(':');
  pieces(id,({oval,tube,cap})=>{
   if(kind==='hair'){
    const long=['waves','sidebraid'].includes(key),bob=key==='bob',curly=key==='curls',sweep=key==='swept';
    cap(a=>1.43+(long?.88:bob?.62:curly?.27:.17)*(1-Math.cos(a))*.5+.08*Math.sin(a),curly?.34:.318,.316,1.478,curly?.285:key==='crop'?.240:.266,.059);
    if(long||bob)oval(0,bob?1.356:1.242,-.124,.299,bob?.322:.37,.225,0,0,0,.80);
    if(key==='crop')for(let i=0;i<5;i++)oval((i-2)*.071,1.677+Math.cos(i*.68)*.029,.16,.075,.05,.103,-.35,0,.10,i%2?.84:1);
    if(curly){
     for(let i=0;i<22;i++){const a=i*2.399,h=.27+i/22*1.10,r=i%4*.006+.061;
      oval(Math.sin(a)*Math.sin(h)*.286,1.49+Math.cos(h)*.243,.056+Math.cos(a)*Math.sin(h)*.264,r*1.3,r,r*1.25,0,a,.17,i%3===0?.79:1);
     }
    }
    if(sweep||bob||long||key==='bun'){
     for(let i=0;i<5;i++){const x=-.16+i*.077;oval(x,1.644+Math.sin((i+1)*.49)*.061,.165-i*.018,.103,.061,.129,-.31,.35,-.44,i%2?.91:.74);}
    }
    if(bob||key==='waves')for(const side of [-1,1])for(let i=0;i<4;i++){
      oval(side*(.158+i*.035),1.635-i*.073,.254-i*.016,.056,.133,.082,-.22,side*.17,side*(.78-i*.18),i%2?.92:1);
    }
    if(bob||key==='waves')for(const sign of [-1,1])for(let i=0;i<3;i++){
     const x=sign*(.244+i*.018),y=(bob?1.344:1.286)-i*.067;
     oval(x,y,.040-i*.061,.088,bob?.146:.234,.091,-.29,.21,sign*(i%2?.36:-.22),i%2?.79:1);
    }
    if(key==='sidebraid'){
     for(let i=0;i<9;i++){const x=-.22-(Math.sin(i*.27)*.063),y=1.395-i*.054,z=.215+i*.003;
      for(const j of [-1,1])oval(x+j*.025,y,z,.046,.068,.049,.11,0,j*.58,i%2?.86:1);}
     oval(-.275,.91,.243,.044,.023,.045,0,0,0,.50);
    }
    if(key==='bun'){
     oval(0,1.660,-.219,.174,.158,.148,0,0,0,.81);
     for(let i=0;i<6;i++){const a=i*Math.PI/3;oval(Math.cos(a)*.096,1.66+Math.sin(a)*.084,-.279,.071,.063,.066,0,0,a,.9+i%2*.14);}
    }
    if(key==='spiky')for(let i=0;i<7;i++)oval(-.20+i*.063,1.69+Math.sin(i*.52)*.080,.16-i*.02,.074,.142-i*.004,.085,-.46,.19,-.56+i*.07,i%2?.80:1);
   }
   if(kind==='beard'){
    const must=['full','moustache'].includes(key);
    if(must)for(const f of [-1,1]){
     oval(f*.062,1.222,.345,.068,.032,.032,0,f*.21,f*-.18);
     oval(f*.112,1.199,.313,.059,.024,.032,0,f*.26,f*-.40,.91);
    }
    if(key==='full'){
     oval(0,1.129,.223,.225,.131,.120,0,0,0,.89);
     for(const f of [-1,1])for(let i=0;i<4;i++){
      const x=f*(.073+i*.045),y=1.091+i*.026;oval(x,y,.271-i*.021,.062,.090,.065,-.16,f*.23,f*-.4,.87+i%2*.12);
     }
    }
    if(key==='goatee'){oval(0,1.145,.297,.086,.050,.040,-.30,0,0,.82);oval(0,1.191,.351,.040,.013,.010);}
    if(key==='stubble'){
     oval(0,1.132,.227,.163,.054,.075,0,0,0,.82);
     for(const f of [-1,1])oval(f*.126,1.166,.210,.10,.042,.079,0,f*.40,f*.40,.78);
    }
   }
   if(kind==='hat'){
    if(key==='Turban'||key==='Bandana'){
     cap(a=>1.53+.21*(1-Math.cos(a)),.356,.35,1.50,.297,.048);
     for(let i=0;i<4;i++)oval(-.035,1.58+i*.041,.236-i*.07,.311-i*.02,.058,.130,.09,0,-.17,.77+i%2*.24);
     oval(key==='Bandana'?.19:-.19,1.635,.285,.095,.071,.057,0,0,-.47,1);
    }else{
     oval(0,key==='Newsboy'?1.617:1.647,.020,.351,.153,.331,0,0,key==='Newsboy'?-.085:0);
     oval(0,1.512,.093,.340,.064,.331,0,0,0,.72);
     oval(0,1.523,.300,.250,.039,.212,.10,0,0,.91);
    }
   }
   if(kind==='lantern'){
    oval(0,1.654,.352,.085,.070,.057,0,0,0,.76);oval(0,1.663,.403,.051,.046,.015,0,0,0,1.37);
   }
   if(kind==='glasses'){
    for(const f of [-1,1]){
     const xc=f*.104,pts=[];
     for(let i=0;i<=16;i++){const a=Math.PI*2*i/16,exponent=key==='roundGlasses'?1:.56;
      pts.push([xc+Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**exponent*.091,1.349+Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**exponent*.067,.389+Math.abs(Math.cos(a))*.004]);
     }
     tube(pts,.009);tube([[f*.192,1.36,.390],[f*.228,1.371,.292],[f*.235,1.350,.212]],.009,.84);
    }
    tube([[-.018,1.361,.399],[0,1.371,.402],[.018,1.361,.399]],.008);
   }
   if(kind==='trim'){
    if(key==='scarf'||key==='shawl'){
     for(let i=0;i<3;i++){const y=key==='scarf'?1.107-i*.026:1.03-i*.042;const wide=key==='scarf'?.126:.23+i*.017;
      const path=Array.from({length:13},(_,j)=>[Math.sin(j*Math.PI/6)*wide,y-.037*Math.cos(j*Math.PI/6),.011+Math.cos(j*Math.PI/6)*(key==='scarf'?.185:.239)]);
      tube(path,.031+(key==='shawl'?.013:0),i%2?.87:1);
     }
     if(key==='scarf'){oval(.054,.878,.246,.069,.195,.036,0,0,.30,.91);oval(-.046,.913,.254,.062,.147,.034,0,0,-.27);}
    }
    if(key==='apron'||key==='vest'){
     const apron=key==='apron';
     if(apron){oval(0,.756,.221,.188,.232,.068,0,0,0);oval(0,.574,.184,.213,.103,.078,0,0,0,.90);}
     for(const f of [-1,1]){
      if(apron)tube([[f*.164,1.003,.068],[f*.166,.966,.177],[f*.145,.892,.236],[f*.141,.756,.258]],.032,.87);
      else oval(f*.140,.793,.197,.104,.251,.073,-.12,f*.13,f*-.11);
     }
     if(apron)oval(0,.741,.287,.098,.073,.025,0,0,0,.83);
    }
    if(key==='cord'){
     const path=Array.from({length:15},(_,i)=>{const a=i/14*2*Math.PI;return [.232*Math.sin(a),.559,.03+.238*Math.cos(a)];});
     tube(path,.023);tube([[.134,.557,.226],[.166,.467,.24],[.15,.372,.221]],.021,.90);
     tube([[.129,.558,.226],[.097,.443,.24],[.100,.401,.214]],.018);
    }
   }
  });
  return sources.get(id);
 }
 const colors={glasses:'#524039',lantern:'#eabd68'};
 function prepare(owner,modules,bones){
  const all={hair:['crop','swept','curls','waves','bob','bun','spiky','sidebraid'],beard:['moustache','full','goatee','stubble'],hat:['Newsboy','Turban','Bandana','Mineiro'],glasses:['glasses','roundGlasses'],trim:['scarf','shawl','apron','vest','cord']};
  const bind=Object.fromEntries(['cabeca','pelveetronco'].map(k=>[k,owner.matrixWorld.clone().premultiply(bones.get(k).o.matrixWorld.clone().invert())]));
  const active=Object.create(null);
 const relief=new T.Matrix4();
  const drop=kind=>{const list=active[kind]?.models||[];for(const m of list){m.removeFromParent();m.material.dispose();modules.splice(modules.findIndex(p=>p.o===m),1);}delete active[kind];};
  const add=(kind,id)=>{
   const joint=kind==='trim'?'pelveetronco':'cabeca',target=bones.get(joint).o;
   const m=new T.Mesh(get(kind+':'+id),new T.MeshStandardMaterial({roughness:.88,vertexColors:true,side:T.DoubleSide}));
   m.castShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.matrix.copy(bind[joint]);target.add(m);
   modules.push({o:m,id:'resident:'+kind});
   return m;
  };
  return {apply(look){
   for(const [kind,options] of Object.entries(all)){
    const id=look[kind];
    if(active[kind]?.id!==id){drop(kind);if(options.includes(id))active[kind]={id,models:[add(kind,id),...(kind==='hat'&&id==='Mineiro'?[add('lantern','lamp')]:[])]};}
    const model=active[kind]?.models||[];
    model[0]?.material.color.set(colors[kind]??look.colors[kind==='trim'?'detail':kind]??'#795540');
    model[1]?.material.color.set(colors.lantern);
    if(kind==='hair'&&model[0]){
     const compact=['Newsboy','Mineiro','Turban'].includes(look.hat)&&['swept','crop','spiky','curls'].includes(look.hair);
     const ratio=compact?.88:1;
     relief.makeScale(ratio,ratio,ratio);relief.setPosition(0,1.35*(1-ratio),.07*(1-ratio));
     model[0].matrix.copy(bind.cabeca).multiply(relief);
     model[0].visible=!(look.hat==='Turban'&&compact);
    }
   }
  },dispose(){for(const k of Object.keys(active))drop(k);}};
 }
 return {prepare};
}
