import {Box3,Matrix4,Vector3} from './three.module.js';

export const HOUSE_BED_NAME='farm-house-bed';
const BED_X=-3.7,BED_Z=-2.17;
const bedBounds=new Box3(new Vector3(-1.17,0,-1.75),new Vector3(1.17,1.27,1.75));

export function houseBedPoints(){
 const point=(x,z,radius,primary=false)=>({x,z,radius,label:'Dormir e começar outro dia',type:'sleep',data:{name:'Cama',houseBed:true,primary}});
 const points=[point(BED_X,-.08,1.6,true)];
 // Points follow the bed's furniture transform after a move or rotation.
 for(const side of [-1,1])for(const offset of [-1.15,0,1.15]){
  points.push(point(BED_X+side*1.39,BED_Z+offset,.94));
 }
 return points;
}

/** Pick the bed in its own coordinates, keeping hit bounds aligned after furniture moves or rotates. */
export function pickHouseBed(ray,region){
 const point=region?.interactions?.find(p=>p.type==='sleep'&&p.data?.houseBed&&p.data?.primary);
 const bed=region?.root?.getObjectByName(HOUSE_BED_NAME);
 if(!point||!bed)return null;
 for(let node=bed;node;node=node.parent)if(!node.visible)return null;
 bed.updateWorldMatrix(true,false);
 const inverse=new Matrix4().copy(bed.matrixWorld).invert();
 return ray.clone().applyMatrix4(inverse).intersectsBox(bedBounds)?point:null;
}
