import * as T from '../three.module.js';

// The character's authored hip pivot is lower than the visual seat anchor
// once its root scale is applied. Keep the butt in the saddle instead of
// burying the inner thighs in the barrel.
export const SADDLE_RIDER_LIFT=.077;
const front=new T.Vector3(0,0,1);
const up=new T.Vector3(0,1,0);
const p=new T.Vector3(),q=new T.Vector3(),sideAxis=new T.Vector3();
const inv=new T.Quaternion(),desiredBoot=new T.Quaternion(),tip=new T.Quaternion();

// Solve from each rig's actual rest vectors (atelier + classic both use
// this). The shin hangs down and slightly back, not folded inward under
// the thigh by a shared Euler roll. The boot stays aligned with the reins.
export function poseSaddleLeg(hip,knee,boot,side){
 p.copy(knee.position).normalize();q.set(side*.195,-.030,.086).normalize();
 hip.quaternion.setFromUnitVectors(p,q);
 inv.copy(hip.quaternion).invert();
 p.copy(boot.position).normalize();
 q.set(side*.085,-.179,-.041).normalize().applyQuaternion(inv);
 knee.quaternion.setFromUnitVectors(p,q);
 inv.copy(hip.quaternion).multiply(knee.quaternion).invert();
 sideAxis.set(1,0,0);
 desiredBoot.setFromAxisAngle(up,side*.087).multiply(tip.setFromAxisAngle(sideAxis,-.015));
 boot.quaternion.copy(inv).multiply(desiredBoot);
}
