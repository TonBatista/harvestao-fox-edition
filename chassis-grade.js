// Local +Z is forward. Average two contact patches per axle. A short
// longitudinal footprint filters the plank lips without lagging on ramps.
export function supportPose(sample,x,z,yaw,front,rear,track,hitch=null){
 const s=Math.sin(yaw),c=Math.cos(yaw);
 function wheel(a,b){
  const u=x+a*s+b*c,v=z+a*c-b*s;
  return (2*sample(u,v)+sample(u+s*.18,v+c*.18)+sample(u-s*.18,v-c*.18))*.25;
 }
 const [A,B]=Array.isArray(track)?track:[track,track];
 const fl=wheel(front,-A),fr=wheel(front,A);
 const rl=wheel(rear,-B),rr=wheel(rear,B);
 const F=(fl+fr)*.5,R=(rl+rr)*.5;
 const slope=hitch===null?(F-R)/(front-rear):(hitch-(F+R)*.5)/1.55;
 const pitch=-Math.atan(Math.max(-.56,Math.min(.56,slope)));
 const roll=Math.atan(Math.max(-.42,Math.min(.42,(fr+rr-fl-rl)*Math.cos(pitch)/(2*(A+B)))));
 return {y:hitch===null?(R*front-F*rear)/(front-rear):(F+R)*.5,pitch,roll};
}
