// Flower terraces leave the central sightline and diagonal walks to the bandstand clear.
export function parterres(k){
 const F=k.fixed;
 for(const side of [-1,1]){
  function lawn(x,z,w,d,tone){
   const u=x*side;
   k.box(F,'#cbb997',u,.082,z,w,.089,d,'stone');
   k.box(F,tone,u,.135,z,w-.19,.06,d-.19,'moss');
   k.solid(u,z,w-.09,d-.09);
   for(let i=0;i<9;i++){
    const a=i*2.4,dx=.36*w*Math.cos(a),dz=.34*d*Math.sin(a);
    k.plant(u+dx,z+dz,.43+.11*Math.sin(i),['#f4bf59','#d96e65','#faf2ca'][i%3]);
   }
  }
  lawn(6.9,-13.5,4.4,8.8,'#759443');
  lawn(6.95,-7.3,4.2,1.75,'#98af55');
  for(const z of [-15.8,-11.4])k.tree(side*7.4,z,.74);
  lawn(7,3.05,4.8,3.7,'#829f4c');
  lawn(6.5,9.64,5.5,2.65,'#97b354');
  k.tree(7.9*side,3,.7);
  k.tree(5.5*side,9.62,.58);
  for(let i=0;i<10;i++){
   const t=i/9;
   const slab=k.box(F,i%2?'#dbbd84':'#dfca99',side*(3.35+6.55*t),.049,6.08+.83*t,.77,.031,1.38,'stone');
   slab.rotation.y=-side*.126;
  }
 }
}
