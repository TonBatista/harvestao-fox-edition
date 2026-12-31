// Frações da janela já reservada pela ação. A simulação é a única dona dos efeitos.
const paths={
 hoe:[.19,2.15,.54,.15],hammer:[.17,2.52,.49,.10],axe:[.25,2.25,.68,.31],
 sickle:[.36,1.27,.80,.52],snowShovel:[.12,1.32,.39,.30],
 water:[.08,1.05,1.15,.06],seed:[.23,.94,1.18,.55],brush:[.08,1.32,.78,.18],
 shears:[.14,1.10,.84,.12],milker:[.06,.96,.70,.12],mower:[.05,.88,.81,.08]
};
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
export function gesture(id,p){
 const spec=paths[id];if(!spec)return null;
 const [prep,peak,reach,arc]=spec;
 const lift=ease(p/.32),strike=ease((p-.33)/.17),release=ease((p-.68)/.32);
 const wind=Math.sin(Math.PI*ease(p/.22));
 const follow=Math.sin(Math.PI*ease((p-.5)/.23));
 const hit=strike*(1-release);
 const arm=prep*wind-(peak*lift+(reach-peak)*strike)*(1-release)+.095*follow;
 const power=['hoe','axe','hammer','snowShovel'].includes(id);
 const tilt=(power?.65:id==='water'?.96:id==='sickle'?.65:0)*lift*(1-release)
   + (power?.94:id==='water'?.62:id==='sickle'?.42:0)*hit;
 return {arm,tilt,other:arm*(power?.78:id==='water'?.57:.24),
  spread:arc*Math.sin(p*Math.PI*2)*Math.sin(p*Math.PI),
  pitch:(power?.34:id==='milker'?.41:.16)*hit-.052*lift*(1-strike),weight:hit};
}
