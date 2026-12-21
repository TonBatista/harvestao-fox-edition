import {cushion} from './tailored-cloth.js';
import * as T from './three.module.js';
import {C,group} from './rural-room.js?v=0.60.25';

// One tiny static illustration for all the sets. No video, lights or extra render pass.
let channel;
function countryside(){
 if(channel)return channel;
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=88;
 const c=canvas.getContext('2d');
 const disc=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const rect=(color,...p)=>{c.fillStyle=color;c.fillRect(...p)};
 rect('#35403f',0,0,128,88);
 c.beginPath();c.roundRect(3,3,122,82,13);c.clip();
 const sky=c.createLinearGradient(0,3,0,68);
 sky.addColorStop(0,'#60accc');sky.addColorStop(1,'#fff0c5');rect(sky,0,0,128,88);
 disc('#ffdf86',90,21,12);
 for(const x of [18,26,33,39,99,106,112])disc('#fff5d8',x,x>80?32:18,x===26?8:5);
 disc('#629481',14,104,69);disc('#9eba69',105,124,87);
 disc('#cfce78',41,183,120);
 rect('#fff2c4',37,47,34,17);rect('#844b36',42,35,5,10);
 c.fillStyle='#be5637';c.beginPath();c.moveTo(31,49);c.lineTo(54,33);c.lineTo(78,49);c.fill();
 rect('#765041',49,52,9,12);rect('#6096a9',62,52,6,6);rect('#755541',85,48,4,19);
 disc('#417776',87,44,12);disc('#7a9f52',84,40,9);
 for(let i=0;i<22;i++)disc(i%2?'#fff6d0':'#ef9358',i*37%127,69+i*7%16,1.6);
 for(let i=0;i<88;i+=3)rect('rgba(55,52,52,.15)',0,i,128,1);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 channel=new T.MeshBasicMaterial({map});channel.userData.noShadow=true;
 return channel;
}

export function television(k,x,top,z,yaw=0,stand=false){
 const p=group(k.fixed,x,top,z,yaw);
 if(stand){
  k.box(p,C.oak,0,-.07,0,1.76,.14,.89,'wood');
  k.box(p,C.trim,0,-.48,0,1.54,.085,.71,'wood');
  for(const a of [-1,1])for(const b of [-1,1])k.box(p,C.dark,.69*a,-top/2,.3*b,.105,top,.11,'wood');
  for(let i=0;i<3;i++)k.box(p,[C.sage,C.rose,C.cream][i],-.32,-.397+i*.085,0,.52,.083,.48,'fabric').rotation.y=.12*i;
  k.solid(x,z,1.76,.89,{angle:yaw});
 }
 for(const sign of [-1,1]){
  k.box(p,C.dark,sign*.42,.072,0,.13,.145,.39,'wood');
  k.beam(p,C.iron,[0,1,0],[sign*.32,1.41,.02],.014,'plain');
  k.ball(p,C.iron,sign*.32,1.41,.02,.027,.027,.027);
 }
 k.ball(p,C.iron,0,.992,0,.14,.1,.12);
 k.box(p,C.dark,0,.56,0,1.27,.89,.635,'wood');
 k.box(p,C.oak,0,.56,.316,1.235,.853,.05,'wood');
 k.box(p,'#35403f',-.118,.56,.347,.95,.742,.06);
 const screen=k.box(p,countryside(),-.118,.56,.381,.891,.68,.012);
 screen.castShadow=screen.receiveShadow=false;
 for(const y of [.825,.646]){
  k.cyl(p,C.iron,.475,y,.358,.074,.047).rotation.x=Math.PI/2;
  k.box(p,C.trim,.475,y,.384,.081,.017,.016).rotation.z=y*8;
 }
 for(let i=0;i<4;i++)k.box(p,C.dark,.475,.29+i*.053,.35,.162,.025,.025);
}

export function snack(k,table,x,y,z,kind='bolo'){
 const p=group(table,x,y,z);
 k.cyl(p,C.cream,0,.023,0,.274,.045);k.cyl(p,'#97af9c',0,.047,0,.241,.015);
 if(kind==='pao'){
  for(const a of [-1,1]){
   const bun=group(p,.092*a,.056,0,a*.26);
   k.ball(bun,'#bb713c',0,.062,0,.097,.076,.178);
   for(const dz of [-.08,0,.08])k.ball(bun,'#f0ca87',0,.13-Math.abs(dz)*.17,dz,.06,.013,.017).rotation.y=.4;
  }
 }else{
  k.cyl(p,'#bd7745',0,.113,0,.195,.12);
  k.cyl(p,'#f9dfad',0,.176,0,.2,.042);
  for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5;
   k.ball(p,'#b74a3a',.125*Math.sin(a),.22,.125*Math.cos(a),.048,.045,.048);
  }
  k.ball(p,C.sage,0,.218,0,.041,.027,.084).rotation.y=.63;
 }
}

export function livingSofa(k){
 const p=group(k.fixed,-3.8,0,1.6);
 for(const side of [-1,1]){
  for(const a of [-1,1])k.box(p,C.dark,.49*a,.124,side*1.04,.13,.21,.135,'wood');
  k.box(p,'#718967',0,.51,side*1.175,1.326,.62,.218);
  cushion(p,[0,.811,side*1.175],[1.34,.276,.19],[-Math.PI/2,0,0]);
  cushion(p,[-.467,.793,side*.521],[1.052,.938,.415],[0,Math.PI/2,.135]);
  cushion(p,[.07,.40,side*.524],[1.21,1.071,.202],[-Math.PI/2,0,0]);
 }
 k.box(p,C.dark,0,.228,0,1.28,.16,2.42,'wood');
 cushion(p,[-.092,.791,-.716],[.704,.658,.377],[-.15,1.18,.35],'embroidered');
 cushion(p,[-.073,.768,.758],[.548,.59,.325],[-.36,1.55,.15],'stripe');
 // Folded blanket over the near arm.
 k.box(p,'#ad6c54',-.17,.913,1.184,.58,.049,.325,'fabric');
 k.box(p,'#ad6c54',-.17,.684,1.333,.58,.474,.043,'fabric');
 for(const y of [.503,.563])k.box(p,C.cream,-.17,y,1.357,.58,.026,.012,'fabric');
 for(let i=0;i<8;i++)k.box(p,C.cream,-.43+i*.074,.421,1.341,.032,.07,.026,'fabric');
 const seat=k.solid(-3.8,1.6,1.5,2.65);
 return {seat,x:-2.64,z:1.66,yaw:Math.PI/2,sitX:-3.23};
}
